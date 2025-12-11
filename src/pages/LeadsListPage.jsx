import { useState, useMemo } from 'react';
import { useLeads } from '../hooks/useLeads';
import LeadForm from '../components/LeadForm';
import Modal from '../components/Modal';
import KanbanBoard from '../components/KanbanBoard';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import { format, isBefore, addDays, parseISO, startOfDay, isSameDay, isAfter } from 'date-fns';
import { UserPlus, MessageCircle, Trophy, XCircle, LayoutGrid, List, BarChart2 } from 'lucide-react';

const LeadsListPage = () => {
    const { leads, loading, error, add, update, remove } = useLeads();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLead, setEditingLead] = useState(null);
    const [filterStatus, setFilterStatus] = useState('All');
    const [searchTerm, setSearchTerm] = useState('');

    // View State
    const [viewMode, setViewMode] = useState('list'); // 'list' | 'board'
    const [showAnalytics, setShowAnalytics] = useState(false);

    // Derived state for filtered leads
    const filteredLeads = useMemo(() => {
        return leads.filter(lead => {
            const matchesStatus = filterStatus === 'All' || lead.status === filterStatus;
            const matchesSearch =
                lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                lead.company.toLowerCase().includes(searchTerm.toLowerCase());
            return matchesStatus && matchesSearch;
        });
    }, [leads, filterStatus, searchTerm]);

    // Derived state for upcoming follow-ups (next 3 days)
    const upcomingFollowUps = useMemo(() => {
        const today = startOfDay(new Date());
        const threeDaysFromNow = addDays(today, 3);

        return leads.filter(lead => {
            if (!lead.nextFollowUpDate || lead.status === 'Won' || lead.status === 'Lost') return false;
            const date = parseISO(lead.nextFollowUpDate);
            return (isSameDay(date, today) || isAfter(date, today)) && isBefore(date, threeDaysFromNow);
        });
    }, [leads]);

    // Derived state for status counts
    const statusCounts = useMemo(() => {
        const counts = { New: 0, Contacted: 0, Won: 0, Lost: 0 };
        leads.forEach(lead => {
            if (counts[lead.status] !== undefined) {
                counts[lead.status]++;
            }
        });
        return counts;
    }, [leads]);

    const handleAddClick = () => {
        setEditingLead(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (lead) => {
        setEditingLead(lead);
        setIsModalOpen(true);
    };

    const handleDeleteClick = async (id) => {
        if (window.confirm("Are you sure you want to delete this lead?")) {
            await remove(id);
        }
    };

    const handleFormSubmit = async (data) => {
        try {
            if (editingLead) {
                await update(editingLead.id, data);
            } else {
                await add(data);
            }
            setIsModalOpen(false);
        } catch (err) {
            alert("Error saving lead: " + err.message);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading leads...</div>;
    if (error) return <div className="p-8 text-center text-red-600">{error}</div>;

    return (
        <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between px-4 sm:px-0 mb-6 gap-4">
                <div className="flex items-center gap-4">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Leads</h1>

                    {/* View Toggles */}
                    <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1 border border-gray-200 dark:border-gray-700">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-md flex items-center gap-2 transition-all ${viewMode === 'list'
                                    ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400'
                                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                }`}
                            title="List View"
                        >
                            <List size={20} />
                        </button>
                        <button
                            onClick={() => setViewMode('board')}
                            className={`p-2 rounded-md flex items-center gap-2 transition-all ${viewMode === 'board'
                                    ? 'bg-white dark:bg-gray-700 shadow-sm text-indigo-600 dark:text-indigo-400'
                                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                                }`}
                            title="Kanban Board"
                        >
                            <LayoutGrid size={20} />
                        </button>
                    </div>

                    {/* Analytics Toggle */}
                    <button
                        onClick={() => setShowAnalytics(!showAnalytics)}
                        className={`p-2 rounded-md flex items-center gap-2 transition-all border ${showAnalytics
                                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 dark:bg-indigo-900/30 dark:border-indigo-800 dark:text-indigo-300'
                                : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-300'
                            }`}
                        title="Toggle Analytics"
                    >
                        <BarChart2 size={20} />
                        <span className="hidden sm:inline text-sm font-medium">Analytics</span>
                    </button>
                </div>

                <div className="flex items-center gap-2 w-full md:w-auto">
                    <button
                        onClick={handleAddClick}
                        className="w-full md:w-auto bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center justify-center gap-2"
                    >
                        <UserPlus size={18} />
                        Add Lead
                    </button>
                </div>
            </div>

            {/* Analytics Section */}
            {showAnalytics && (
                <div className="animate-fade-in-down mb-8">
                    <AnalyticsDashboard />
                </div>
            )}

            {/* KPI Cards (Only show in List view or if Analytics is hidden to save space? Actually let's keep them, they are useful summary) */}
            {/* Let's keep them but maybe make them collapsible or smaller? For now, standard layout. */}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
                {/* New Leads */}
                <div
                    onClick={() => { setFilterStatus("New"); setSearchTerm(""); }}
                    className={`bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl border transition-all duration-300 cursor-pointer ${filterStatus === 'New' ? 'ring-2 ring-blue-500 transform scale-105' : 'border-gray-100 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1'
                        }`}
                >
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400">
                                    <UserPlus size={24} />
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">New Leads</dt>
                                    <dd>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{statusCounts.New}</div>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Contacted */}
                <div
                    onClick={() => { setFilterStatus("Contacted"); setSearchTerm(""); }}
                    className={`bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl border transition-all duration-300 cursor-pointer ${filterStatus === 'Contacted' ? 'ring-2 ring-yellow-500 transform scale-105' : 'border-gray-100 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1'
                        }`}
                >
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400">
                                    <MessageCircle size={24} />
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Contacted</dt>
                                    <dd>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{statusCounts.Contacted}</div>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Won */}
                <div
                    onClick={() => { setFilterStatus("Won"); setSearchTerm(""); }}
                    className={`bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl border transition-all duration-300 cursor-pointer ${filterStatus === 'Won' ? 'ring-2 ring-green-500 transform scale-105' : 'border-gray-100 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1'
                        }`}
                >
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400">
                                    <Trophy size={24} />
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Won Deals</dt>
                                    <dd>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{statusCounts.Won}</div>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Lost */}
                <div
                    onClick={() => { setFilterStatus("Lost"); setSearchTerm(""); }}
                    className={`bg-white dark:bg-gray-800 overflow-hidden shadow-lg rounded-xl border transition-all duration-300 cursor-pointer ${filterStatus === 'Lost' ? 'ring-2 ring-red-500 transform scale-105' : 'border-gray-100 dark:border-gray-700 hover:shadow-xl hover:-translate-y-1'
                        }`}
                >
                    <div className="p-5">
                        <div className="flex items-center">
                            <div className="flex-shrink-0">
                                <div className="flex items-center justify-center h-12 w-12 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                                    <XCircle size={24} />
                                </div>
                            </div>
                            <div className="ml-5 w-0 flex-1">
                                <dl>
                                    <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">Lost</dt>
                                    <dd>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">{statusCounts.Lost}</div>
                                    </dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Upcoming Follow-ups (Show only in List View or logic?) -> Useful in both, keep it. */}
            {upcomingFollowUps.length > 0 && (
                <div className="mb-8 px-4 sm:px-0">
                    <h2 className="text-lg font-medium text-gray-900 dark:text-white mb-3">Upcoming Follow-ups (Next 3 Days)</h2>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {upcomingFollowUps.map(lead => (
                            <div key={lead.id} className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 shadow-sm dark:bg-yellow-900/20 dark:border-yellow-900/50">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">{lead.name}</p>
                                        <p className="text-xs text-yellow-600 dark:text-yellow-400">{lead.company}</p>
                                    </div>
                                    <span className="text-xs font-semibold bg-yellow-100 text-yellow-800 py-1 px-2 rounded-full dark:bg-yellow-900 dark:text-yellow-300">
                                        {format(parseISO(lead.nextFollowUpDate), 'MMM d')}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Filters (Hidden in Board View for now as Board shows all columns? Or maybe keep search?) */}
            {viewMode === 'list' && (
                <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-4 mb-6 mx-4 sm:mx-0 flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                        <input
                            type="text"
                            placeholder="Search by name, email, company..."
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm p-2 border"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div>
                        <select
                            className="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white sm:text-sm p-2 border"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                        >
                            <option value="All">All Status</option>
                            <option value="New">New</option>
                            <option value="Contacted">Contacted</option>
                            <option value="Won">Won</option>
                            <option value="Lost">Lost</option>
                        </select>
                    </div>
                </div>
            )}

            {/* Main Content Area */}
            {viewMode === 'board' ? (
                <div className="h-[calc(100vh-300px)] px-4 sm:px-0">
                    <KanbanBoard onEdit={handleEditClick} />
                </div>
            ) : (
                /* List View */
                <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-lg mx-4 sm:mx-0">
                    {filteredLeads.length === 0 ? (
                        <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                            No leads found.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-700">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Name</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Status</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Source</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Next Follow-up</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200 dark:bg-gray-800 dark:divide-gray-700">
                                    {filteredLeads.map((lead) => (
                                        <tr key={lead.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white">{lead.name}</div>
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">{lead.company}</div>
                                                        <div className="text-xs text-gray-400">{lead.email}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                            ${lead.status === 'New' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                                                        lead.status === 'Won' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                                            lead.status === 'Lost' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                                                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}`}>
                                                    {lead.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                {lead.source}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                {lead.nextFollowUpDate ? format(parseISO(lead.nextFollowUpDate), 'MMM d, yyyy') : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button onClick={() => handleEditClick(lead)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-300 mr-4">Edit</button>
                                                <button onClick={() => handleDeleteClick(lead.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300">Delete</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingLead ? "Edit Lead" : "Add Lead"}
            >
                <LeadForm
                    initialData={editingLead}
                    onSubmit={handleFormSubmit}
                    onCancel={() => setIsModalOpen(false)}
                />
            </Modal>
        </div>
    );
};

export default LeadsListPage;
