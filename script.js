// Global variables
        let currentDate = new Date();
        let currentYear = currentDate.getFullYear();
        let currentMonth = currentDate.getMonth();
        let selectedDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        let diaryData = {};

        // Load data from localStorage
        function loadData() {
            const saved = localStorage.getItem('teacherDiary');
            if (saved) {
                diaryData = JSON.parse(saved);
            } else {
                // Sample data for demonstration
                const today = new Date().toISOString().split('T')[0];
                diaryData[today] = {
                    notes: "Welcome to your digital diary! Click on any day to add notes and schedule meetings.",
                    meetings: [
                        { time: "09:00", description: "Morning assembly" },
                        { time: "14:00", description: "Staff meeting" }
                    ]
                };
                // Add a sample for tomorrow
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 1);
                const tomorrowStr = tomorrow.toISOString().split('T')[0];
                diaryData[tomorrowStr] = {
                    notes: "Prepare lesson plans for next week.",
                    meetings: [
                        { time: "11:00", description: "Parent-teacher meeting" }
                    ]
                };
                saveToLocalStorage();
            }
            updateCalendar();
            displaySelectedDay();
        }

        function saveToLocalStorage() {
            localStorage.setItem('teacherDiary', JSON.stringify(diaryData));
        }

        // Calendar generation
        function updateCalendar() {
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                               'July', 'August', 'September', 'October', 'November', 'December'];
            document.getElementById('currentMonth').innerText = `${monthNames[currentMonth]} ${currentYear}`;
            
            const firstDay = new Date(currentYear, currentMonth, 1).getDay();
            const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
            
            let calendarHTML = '';
            let date = 1;
            
            for (let i = 0; i < 6; i++) {
                calendarHTML += '<tr>';
                for (let j = 0; j < 7; j++) {
                    if (i === 0 && j < firstDay) {
                        calendarHTML += '<td></td>';
                    } else if (date > daysInMonth) {
                        calendarHTML += '<td></td>';
                    } else {
                        const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
                        const hasNote = diaryData[dateStr] && diaryData[dateStr].notes && diaryData[dateStr].notes.trim() !== '';
                        const hasMeeting = diaryData[dateStr] && diaryData[dateStr].meetings && diaryData[dateStr].meetings.length > 0;
                        const isToday = dateStr === new Date().toISOString().split('T')[0];
                        const isSelected = dateStr === selectedDate;
                        
                        let cellClass = '';
                        if (hasNote) cellClass += ' has-note';
                        if (hasMeeting) cellClass += ' has-meeting';
                        if (isToday) cellClass += ' today';
                        if (isSelected) cellClass += ' selected';
                        
                        calendarHTML += `<td class="${cellClass}" onclick="selectDate('${dateStr}')">
                                            <div class="day-number">${date}</div>
                                        </td>`;
                        date++;
                    }
                }
                calendarHTML += '</tr>';
                if (date > daysInMonth) break;
            }
            
            document.getElementById('calendarBody').innerHTML = calendarHTML;
        }

        // Date selection
        function selectDate(dateStr) {
            selectedDate = dateStr;
            displaySelectedDay();
            updateCalendar(); // Refresh to show selected highlight
        }

        function displaySelectedDay() {
            const [year, month, day] = selectedDate.split('-');
            const dateObj = new Date(year, month - 1, day);
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
            document.getElementById('selectedDateDisplay').innerHTML = dateObj.toLocaleDateString(undefined, options);
            
            const data = diaryData[selectedDate] || { notes: '', meetings: [] };
            document.getElementById('notesContent').value = data.notes || '';
            
            // Display meetings
            const meetingsList = document.getElementById('meetingsList');
            if (data.meetings && data.meetings.length > 0) {
                meetingsList.innerHTML = data.meetings.map((meeting, index) => `
                    <div class="meeting-item">
                        <div>
                            <span class="meeting-time">${meeting.time}</span>
                            <span> - ${meeting.description}</span>
                        </div>
                        <button class="delete-meeting" onclick="deleteMeeting(${index})">Delete</button>
                    </div>
                `).join('');
            } else {
                meetingsList.innerHTML = '<div class="no-data">No meetings scheduled for this day</div>';
            }
        }

        // Meeting management
        function addMeeting() {
            const time = document.getElementById('meetingTime').value;
            const desc = document.getElementById('meetingDesc').value;
            
            if (!time || !desc) {
                showMessage('Please enter both time and description', 'error');
                return;
            }
            
            if (!diaryData[selectedDate]) {
                diaryData[selectedDate] = { notes: '', meetings: [] };
            }
            if (!diaryData[selectedDate].meetings) {
                diaryData[selectedDate].meetings = [];
            }
            
            diaryData[selectedDate].meetings.push({ time, description: desc });
            saveToLocalStorage();
            displaySelectedDay();
            updateCalendar();
            showMessage('Meeting added successfully!', 'success');
            
            // Clear inputs
            document.getElementById('meetingTime').value = '';
            document.getElementById('meetingDesc').value = '';
        }

        function deleteMeeting(index) {
            if (diaryData[selectedDate] && diaryData[selectedDate].meetings) {
                diaryData[selectedDate].meetings.splice(index, 1);
                saveToLocalStorage();
                displaySelectedDay();
                updateCalendar();
                showMessage('Meeting deleted', 'success');
            }
        }

        // Save current day's notes
        function saveCurrentDay() {
            const notes = document.getElementById('notesContent').value;
            
            if (!diaryData[selectedDate]) {
                diaryData[selectedDate] = { notes: '', meetings: [] };
            }
            
            diaryData[selectedDate].notes = notes;
            if (!diaryData[selectedDate].meetings) {
                diaryData[selectedDate].meetings = [];
            }
            
            saveToLocalStorage();
            updateCalendar();
            showMessage('Diary entry saved! ✓', 'success');
        }

        // Export functionality
        function exportToPDF() {
            const data = diaryData[selectedDate] || { notes: 'No notes for this day', meetings: [] };
            const [year, month, day] = selectedDate.split('-');
            const dateObj = new Date(year, month - 1, day);
            
            const exportWindow = window.open('', '_blank');
            exportWindow.document.write(`
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Diary Entry - ${dateObj.toLocaleDateString()}</title>
                    <style>
                        body {
                            font-family: 'Segoe UI', Arial, sans-serif;
                            padding: 40px;
                            max-width: 800px;
                            margin: 0 auto;
                        }
                        h1 { color: #667eea; border-bottom: 3px solid #667eea; padding-bottom: 10px; }
                        .date { font-size: 1.5em; color: #ee5a24; margin: 20px 0; }
                        .section { margin: 30px 0; }
                        .section h2 { color: #764ba2; }
                        .meeting {
                            background: #f0f0f0;
                            padding: 10px;
                            margin: 10px 0;
                            border-left: 4px solid #ee5a24;
                        }
                        .notes {
                            background: #fafafa;
                            padding: 20px;
                            border-radius: 10px;
                            line-height: 1.6;
                        }
                        @media print {
                            body { margin: 0; padding: 20px; }
                        }
                    </style>
                </head>
                <body>
                    <h1>📚 Teacher's Diary Entry</h1>
                    <div class="date">${dateObj.toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</div>
                    
                    <div class="section">
                        <h2>📝 Notes</h2>
                        <div class="notes">${data.notes.replace(/\n/g, '<br>') || 'No notes recorded'}</div>
                    </div>
                    
                    <div class="section">
                        <h2>📅 Meetings & Schedule</h2>
                        ${data.meetings && data.meetings.length > 0 ? 
                            data.meetings.map(m => `<div class="meeting"><strong>${m.time}</strong> - ${m.description}</div>`).join('') : 
                            '<p>No meetings scheduled</p>'}
                    </div>
                    
                    <p style="margin-top: 50px; color: #999; font-size: 0.8em;">Generated from Teacher's Digital Diary</p>
                </body>
                </html>
            `);
            exportWindow.document.close();
            exportWindow.print();
        }

        function showMessage(msg, type) {
            const messageDiv = document.getElementById('message');
            messageDiv.textContent = msg;
            messageDiv.className = `message ${type}`;
            messageDiv.style.display = 'block';
            setTimeout(() => {
                messageDiv.style.display = 'none';
            }, 3000);
        }

        // Navigation
        function previousMonth() {
            currentMonth--;
            if (currentMonth < 0) {
                currentMonth = 11;
                currentYear--;
            }
            updateCalendar();
        }

        function nextMonth() {
            currentMonth++;
            if (currentMonth > 11) {
                currentMonth = 0;
                currentYear++;
            }
            updateCalendar();
        }

        // Initialize
        loadData();
        
        // Add CSS for selected date
        const style = document.createElement('style');
        style.textContent = `
            .calendar td.selected {
                background: #667eea20;
                border: 2px solid #667eea;
            }
        `;
        document.head.appendChild(style);