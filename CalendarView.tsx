
import React from 'react';
import { Lead } from '../types';
import { Calendar as CalendarIcon, Clock, MapPin, MessageCircle } from 'lucide-react';

interface CalendarViewProps {
  leads: Lead[];
}

const CalendarView: React.FC<CalendarViewProps> = ({ leads }) => {
  // Filter leads that have a meeting date
  const meetings = leads
    .filter(l => l.meetingDate)
    .sort((a, b) => new Date(a.meetingDate!).getTime() - new Date(b.meetingDate!).getTime());

  // Helper to format date
  const formatDateTime = (isoString: string) => {
    const date = new Date(isoString);
    return {
        day: date.getDate(),
        month: date.toLocaleDateString('pt-BR', { month: 'short' }).toUpperCase(),
        time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        fullDate: date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })
    };
  };

  const getDayOfWeek = (date: Date) => date.getDay(); // 0 = Sunday
  const getDaysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

  // Simple Month View Logic (For Current Month - Static for MVP, usually would have state)
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const startDay = getDayOfWeek(new Date(currentYear, currentMonth, 1));

  const calendarDays = [];
  // Empty slots for start of month
  for (let i = 0; i < startDay; i++) {
      calendarDays.push(null);
  }
  // Days
  for (let i = 1; i <= daysInMonth; i++) {
      calendarDays.push(i);
  }

  // Get meetings for specific day
  const getMeetingsForDay = (day: number) => {
      return meetings.filter(m => {
          const mDate = new Date(m.meetingDate!);
          return mDate.getDate() === day && mDate.getMonth() === currentMonth && mDate.getFullYear() === currentYear;
      });
  };

  return (
    <div className="p-4 md:p-6 h-full flex flex-col animate-fade-in">
        <header className="mb-6">
            <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
                <CalendarIcon size={28} className="text-blue-600" /> Agenda de Reuniões
            </h1>
            <p className="text-slate-500 text-sm">Próximos compromissos e calendário mensal.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            {/* Left: Upcoming List */}
            <div className="lg:col-span-1 bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6 flex flex-col h-full overflow-hidden">
                <h3 className="font-bold text-slate-800 mb-4 text-lg">Próximas Reuniões</h3>
                
                <div className="overflow-y-auto space-y-4 pr-2">
                    {meetings.length === 0 ? (
                        <p className="text-slate-400 text-sm text-center py-10">Nenhuma reunião agendada.</p>
                    ) : (
                        meetings.map(lead => {
                            const { day, month, time, fullDate } = formatDateTime(lead.meetingDate!);
                            const isPast = new Date(lead.meetingDate!) < new Date();

                            return (
                                <div key={lead.id} className={`flex gap-3 p-3 rounded-lg border ${isPast ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-white border-blue-100 shadow-sm'}`}>
                                    <div className="flex flex-col items-center justify-center bg-blue-50 text-blue-700 rounded-lg min-w-[50px] h-[60px]">
                                        <span className="text-[10px] font-bold">{month}</span>
                                        <span className="text-xl font-bold leading-none">{day}</span>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-slate-800 truncate" title={lead.company}>{lead.company}</h4>
                                        <p className="text-xs text-slate-500 truncate">{lead.name}</p>
                                        <div className="flex items-center gap-3 mt-2 text-xs text-slate-600">
                                            <span className="flex items-center gap-1 font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                                <Clock size={12} /> {time}
                                            </span>
                                            {lead.whatsapp && <MessageCircle size={12} className="text-green-500" />}
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Right: Calendar Grid */}
            <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-4 md:p-6 flex flex-col h-full">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-slate-800 text-lg capitalize">
                        {today.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
                    </h3>
                    <div className="flex gap-2">
                         <span className="text-xs flex items-center gap-1">
                             <span className="w-2 h-2 rounded-full bg-blue-500"></span> Reunião
                         </span>
                    </div>
                </div>

                <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden flex-1">
                    {['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(day => (
                        <div key={day} className="bg-slate-50 p-2 text-center text-xs font-bold text-slate-500 uppercase">
                            {day}
                        </div>
                    ))}
                    
                    {calendarDays.map((day, idx) => {
                        const dayMeetings = day ? getMeetingsForDay(day) : [];
                        const isToday = day === today.getDate();

                        return (
                            <div key={idx} className={`bg-white p-2 min-h-[80px] flex flex-col ${!day ? 'bg-slate-50' : ''}`}>
                                {day && (
                                    <>
                                        <span className={`text-sm font-bold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-blue-600 text-white' : 'text-slate-700'}`}>
                                            {day}
                                        </span>
                                        <div className="space-y-1 overflow-y-auto max-h-[80px]">
                                            {dayMeetings.map(m => (
                                                <div key={m.id} className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded truncate font-medium cursor-help" title={`${formatDateTime(m.meetingDate!).time} - ${m.company}`}>
                                                    {formatDateTime(m.meetingDate!).time} {m.company}
                                                </div>
                                            ))}
                                        </div>
                                    </>
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </div>
    </div>
  );
};

export default CalendarView;
