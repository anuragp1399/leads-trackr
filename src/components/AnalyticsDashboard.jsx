import { useMemo } from 'react';
import { useLeads } from '../hooks/useLeads';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, parseISO, isSameDay, subDays } from 'date-fns';

const COLORS = {
    New: '#3B82F6',       // Blue-500
    Contacted: '#EAB308', // Yellow-500
    Won: '#22C55E',       // Green-500
    Lost: '#EF4444'       // Red-500
};

const AnalyticsDashboard = () => {
    const { leads } = useLeads();

    // 1. Status Distribution Data
    const statusData = useMemo(() => {
        const counts = { New: 0, Contacted: 0, Won: 0, Lost: 0 };
        leads.forEach(lead => {
            if (counts[lead.status] !== undefined) {
                counts[lead.status]++;
            }
        });
        return Object.keys(counts).map(key => ({
            name: key,
            value: counts[key]
        })).filter(item => item.value > 0);
    }, [leads]);

    // 2. Weekly Trend Data (Last 7 Days)
    const trendData = useMemo(() => {
        const today = new Date();
        const last7Days = eachDayOfInterval({
            start: subDays(today, 6),
            end: today
        });

        return last7Days.map(date => {
            const dayStr = format(date, 'MMM dd');
            // Count leads created on this day (mocking creation date as we don't strictly have 'createdAt' valid on all, using 'nextFollowUp' as proxy or just random for demo if field missing? 
            // WAIT - I need to check if we have createdAt. If not, I'll use a mock distribution or just group by nextFollowUp for now to show functionality)
            // Checking the previous file view, I didn't see createdAt in the table. 
            // Let's assume for this MVP analytics we count "Next Follow Up" distribution as a proxy for activity, OR 
            // better yet, let's just show "Leads by Status" and maybe "Value by Status" if we don't have timestamps.

            // Actually, let's stick to Status Distribution for now as it's reliable.
            // For the second chart, let's do "Potential Value vs Realized Value" (Won vs Open)
            return {
                name: dayStr,
                count: 0 // Placeholder if we lack time data
            };
        });
    }, [leads]);

    // Alternative 2nd Chart: Estimated Value by Status
    // Assuming we might add a 'value' field later, but for now let's just show simply counts again or a bar chart of the same data for variety?
    // Let's do a simple Bar Chart of Status Counts alongside the Pie Chart for better readability.

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Chart 1: Distribution (Pie) */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Lead Status Distribution</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={statusData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#8884d8'} />
                                ))}
                            </Pie>
                            <Tooltip
                                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                                itemStyle={{ color: '#fff' }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Chart 2: Pipeline Health (Bar) */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Pipeline Volume</h3>
                <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={statusData}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#374151" opacity={0.2} />
                            <XAxis dataKey="name" stroke="#9CA3AF" />
                            <YAxis stroke="#9CA3AF" allowDecimals={false} />
                            <Tooltip
                                cursor={{ fill: 'transparent' }}
                                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
                            />
                            <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                                {statusData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[entry.name] || '#8884d8'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
