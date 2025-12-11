import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useLeads } from '../hooks/useLeads';
import { UserPlus, MessageCircle, Trophy, XCircle } from 'lucide-react';

const statusColumns = {
    'New': { label: 'New Leads', icon: UserPlus, color: 'blue' },
    'Contacted': { label: 'Contacted', icon: MessageCircle, color: 'yellow' },
    'Won': { label: 'Won Deals', icon: Trophy, color: 'green' },
    'Lost': { label: 'Lost', icon: XCircle, color: 'red' }
};

const KanbanBoard = ({ onEdit }) => {
    const { leads, update } = useLeads();

    const onDragEnd = async (result) => {
        const { destination, source, draggableId } = result;

        if (!destination) return;

        if (
            destination.droppableId === source.droppableId &&
            destination.index === source.index
        ) {
            return;
        }

        const newStatus = destination.droppableId;

        // Optimistic update could happen here, but we'll rely on Firestore listener for now
        // or we could optimistically update local state if we had it exposed from useLeads differently.
        // For simplicity and correctness with the hook structure, we await the update.
        try {
            await update(draggableId, { status: newStatus });
        } catch (error) {
            console.error("Failed to update lead status:", error);
            alert("Failed to move lead. Please try again.");
        }
    };

    // Group leads by status
    const columns = {
        'New': leads.filter(l => l.status === 'New'),
        'Contacted': leads.filter(l => l.status === 'Contacted'),
        'Won': leads.filter(l => l.status === 'Won'),
        'Lost': leads.filter(l => l.status === 'Lost')
    };

    return (
        <div className="h-full overflow-x-auto overflow-y-hidden">
            <DragDropContext onDragEnd={onDragEnd}>
                <div className="flex h-full min-w-full gap-4 pb-4">
                    {Object.entries(statusColumns).map(([statusId, config]) => (
                        <div key={statusId} className="flex-shrink-0 w-80 flex flex-col bg-gray-100 dark:bg-gray-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                            {/* Column Header */}
                            <div className={`p-4 border-b border-gray-200 dark:border-gray-700 bg-${config.color}-50 dark:bg-${config.color}-900/10 rounded-t-xl flex items-center justify-between`}>
                                <div className="flex items-center gap-2">
                                    <config.icon className={`w-5 h-5 text-${config.color}-600 dark:text-${config.color}-400`} />
                                    <h3 className={`font-semibold text-${config.color}-900 dark:text-${config.color}-100`}>{config.label}</h3>
                                </div>
                                <span className={`bg-${config.color}-200 dark:bg-${config.color}-800 text-${config.color}-700 dark:text-${config.color}-300 text-xs px-2 py-1 rounded-full font-bold`}>
                                    {columns[statusId]?.length || 0}
                                </span>
                            </div>

                            {/* Droppable Area */}
                            <Droppable droppableId={statusId}>
                                {(provided, snapshot) => (
                                    <div
                                        ref={provided.innerRef}
                                        {...provided.droppableProps}
                                        className={`flex-1 p-3 overflow-y-auto min-h-[150px] transition-colors ${snapshot.isDraggingOver ? 'bg-gray-200 dark:bg-gray-700/50' : ''
                                            }`}
                                    >
                                        {columns[statusId]?.map((lead, index) => (
                                            <Draggable key={lead.id} draggableId={lead.id} index={index}>
                                                {(provided, snapshot) => (
                                                    <div
                                                        ref={provided.innerRef}
                                                        {...provided.draggableProps}
                                                        {...provided.dragHandleProps}
                                                        className={`bg-white dark:bg-gray-800 p-4 mb-3 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 group hover:shadow-md transition-all ${snapshot.isDragging ? 'rotate-2 scale-105 shadow-xl ring-2 ring-indigo-500 z-50' : ''
                                                            }`}
                                                        style={provided.draggableProps.style}
                                                        onClick={() => onEdit && onEdit(lead)}
                                                    >
                                                        <div className="font-medium text-gray-900 dark:text-white mb-1">{lead.name}</div>
                                                        <div className="text-sm text-gray-500 dark:text-gray-400 mb-2 truncate">{lead.company}</div>

                                                        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-50 dark:border-gray-700/50">
                                                            <div className="text-xs text-gray-400 font-mono">
                                                                {lead.value ? `$${lead.value.toLocaleString()}` : '-'}
                                                            </div>
                                                            {lead.source && (
                                                                <span className="text-[10px] uppercase tracking-wider text-gray-400 bg-gray-50 dark:bg-gray-700 px-1.5 py-0.5 rounded">
                                                                    {lead.source}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </Draggable>
                                        ))}
                                        {provided.placeholder}
                                    </div>
                                )}
                            </Droppable>
                        </div>
                    ))}
                </div>
            </DragDropContext>
        </div>
    );
};

export default KanbanBoard;
