import { ko } from 'date-fns/locale';
import { Calendar } from '@/components/ui/calendar';

interface ScheduleCalendarProps {
    selectedDate: Date | undefined;
    onDateSelect: (date: Date | undefined) => void;
    scheduledDates: Date[];
    className?: string;
    compact?: boolean; // New prop
}

/**
 * 프로젝트 표준 프리미엄 글래스 디자인이 적용된 일정 관리용 캘린더
 */
export default function ScheduleCalendar({
    selectedDate,
    onDateSelect,
    scheduledDates,
    className = '',
    compact = false, // Default false
}: ScheduleCalendarProps) {
    return (
        <div className={`bg-white/50 backdrop-blur-md border border-white/80 rounded-[32px] p-6 shadow-sm ${className}`}>
            <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={onDateSelect}
                fixedWeeks={false}
                showOutsideDays={true}
                locale={ko}
                modifiers={{
                    booked: scheduledDates,
                    sunday: (date) => date.getDay() === 0,
                }}
                modifiersClassNames={{
                    booked: 'booked-day',
                    selected: '!bg-[#03346C] !text-white font-bold rounded-full shadow-md',
                    today: 'border-2 border-[#5A8AB2] text-[#03346C] font-bold rounded-full',
                    sunday: 'sunday-text'
                }}
                className="w-full p-0 bg-transparent"
            />

            <style dangerouslySetInnerHTML={{
                __html: `
                .booked-day {
                    position: relative;
                    font-weight: 700 !important;
                    color: #03346C !important;
                }
                .booked-day::after {
                    content: '';
                    position: absolute;
                    bottom: 4px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 4px;
                    height: 4px;
                    background-color: #5A8AB2;
                    border-radius: 50%;
                }
                .booked-day[data-selected="true"],
                .booked-day[aria-selected="true"],
                .booked-day[data-selected-single="true"],
                .rdp-day_selected.booked-day {
                    color: white !important;
                }
                .booked-day[data-selected="true"]::after,
                .booked-day[aria-selected="true"]::after,
                .booked-day[data-selected-single="true"]::after,
                .rdp-day_selected.booked-day::after {
                    background-color: white;
                }
                
                /* Global: Outside Days Gray */
                /* Global: Outside Days Gray */
                .rdp-day_outside, 
                .rdp-day_outside button {
                    color: #d1d5db !important; /* Gray-300 */
                    opacity: 0.5 !important;
                }
                
                /* Global: Sundays Red */
                .sunday-text:not(.rdp-day_outside) {
                    color: #EF4444 !important; /* Red-500 */
                }
                
                 /* Selected Sunday should remain white text */
                .sunday-text[aria-selected="true"]:not(.rdp-day_outside) {
                    color: white !important;
                }

                /* Compact Mode Adjustments */
                ${compact ? `
                .rdp {
                    margin: 0 auto;
                    height: 100%;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }
                .rdp-months {
                    justify-content: center;
                }
                .rdp-head_cell { 
                    font-size: 0.65rem; 
                    padding-bottom: 0.2rem;
                    color: #5A8AB2;
                    font-weight: 700;
                }
                .rdp-button { 
                    width: 1.6rem !important; 
                    height: 1.6rem !important; 
                    font-size: 0.75rem !important;
                }
                .rdp-nav_button {
                    width: 1.25rem !important;
                    height: 1.25rem !important;
                }
                .bg-white\\/50 {
                   padding: 0 !important;
                }
                .rdp-month {
                    margin: 0 !important;
                }
                .rdp-caption {
                    margin-bottom: 0.5rem;
                    padding: 0 0.5rem;
                }
                .rdp-caption_label {
                    font-size: 0.9rem !important;
                }
                .rdp-table {
                    margin: 0 auto;
                    max-width: 100%;
                }
                .rdp-tbody {
                    
                }
                ` : ''}
                }
            `}} />

        </div>
    );
}
