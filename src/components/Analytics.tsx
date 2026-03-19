import React, { useEffect, useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Award, Activity, Calendar } from 'lucide-react';
import { useFirebase } from '../context/FirebaseContext';
import { collection, query, where, orderBy, limit, getDocs, collectionGroup } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { WorkoutSet } from '../types';
import { format, subDays, startOfDay } from 'date-fns';

export default function Analytics() {
  const { user } = useFirebase();
  const [volumeData, setVolumeData] = useState<{ date: string; volume: number }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchAnalytics = async () => {
      try {
        const last7Days = Array.from({ length: 7 }, (_, i) => {
          const date = subDays(new Date(), i);
          return {
            date: format(date, 'MMM dd'),
            fullDate: startOfDay(date),
            volume: 0
          };
        }).reverse();

        // Query all sets for the user across all workouts
        // Note: For large datasets, this should be pre-aggregated on the server or in a dedicated collection
        const workoutsQuery = query(
          collection(db, 'workouts'),
          where('userId', '==', user.uid),
          where('status', '==', 'completed'),
          orderBy('date', 'desc'),
          limit(20)
        );

        const workoutsSnap = await getDocs(workoutsQuery);
        const volumesByDate: { [key: string]: number } = {};

        for (const workoutDoc of workoutsSnap.docs) {
          const setsSnap = await getDocs(collection(db, 'workouts', workoutDoc.id, 'sets'));
          const workoutDate = format(workoutDoc.data().date.toDate(), 'MMM dd');
          
          let workoutVolume = 0;
          setsSnap.docs.forEach(setDoc => {
            const set = setDoc.data() as WorkoutSet;
            if (set.completed) {
              workoutVolume += (set.weight * set.reps);
            }
          });

          volumesByDate[workoutDate] = (volumesByDate[workoutDate] || 0) + workoutVolume;
        }

        const finalData = last7Days.map(d => ({
          date: d.date,
          volume: volumesByDate[d.date] || 0
        }));

        setVolumeData(finalData);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'workouts');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [user]);

  return (
    <div className="p-4 max-w-2xl mx-auto space-y-8 pb-24">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-zinc-100">Analytics</h1>
        <div className="bg-zinc-900 border border-zinc-800 text-zinc-400 px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2">
          <Calendar className="w-4 h-4" />
          Last 7 Days
        </div>
      </div>

      {/* Volume Chart */}
      <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-6 shadow-xl">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-500/10 rounded-lg">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
          </div>
          <div>
            <h3 className="font-bold text-zinc-100">Total Volume</h3>
            <p className="text-xs text-zinc-500 uppercase tracking-widest font-medium">Sets × Reps × Weight</p>
          </div>
        </div>
        
        <div className="h-64 w-full">
          {loading ? (
            <div className="h-full flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={volumeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                <XAxis 
                  dataKey="date" 
                  stroke="#71717a" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  dy={10}
                />
                <YAxis 
                  stroke="#71717a" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false}
                  tickFormatter={(value) => `${value / 1000}k`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '12px' }}
                  itemStyle={{ color: '#10b981' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="volume" 
                  stroke="#10b981" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#10b981', strokeWidth: 2, stroke: '#18181b' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-4">
          <Activity className="w-5 h-5 text-blue-500 mb-2" />
          <div className="text-2xl font-bold text-zinc-100">
            {volumeData.reduce((acc, d) => acc + (d.volume > 0 ? 1 : 0), 0)}
          </div>
          <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Active Days</div>
        </div>
        <div className="bg-zinc-900/40 border border-zinc-800/50 rounded-2xl p-4">
          <TrendingUp className="w-5 h-5 text-emerald-500 mb-2" />
          <div className="text-2xl font-bold text-zinc-100">
            {Math.round(volumeData.reduce((acc, d) => acc + d.volume, 0) / 1000)}k
          </div>
          <div className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Total Volume (lbs)</div>
        </div>
      </div>
    </div>
  );
}
