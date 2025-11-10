 <script>
        // Tab Navigation
        function showTab(tabName) {
            // Hide all tabs
            document.querySelectorAll('.tab-content').forEach(tab => {
                tab.classList.remove('active');
            });
            
            // Remove active class from all tab buttons
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Show selected tab
            document.getElementById(tabName).classList.add('active');
            
            // Add active class to clicked button
            const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
            activeBtn.classList.add('active');
        }

        // Tab button click handlers
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                showTab(btn.dataset.tab);
            });
        });

        // Notification System
        function showNotification(message, type = 'success') {
            const notification = document.createElement('div');
            notification.className = `notification rounded-lg shadow-lg p-4 mb-2 flex items-center space-x-3 min-w-[300px]`;
            
            const icon = type === 'success' ? 'fa-check-circle text-green-500' : 
                        type === 'error' ? 'fa-exclamation-circle text-red-500' : 
                        'fa-info-circle text-blue-500';
            
            notification.innerHTML = `
                <i class="fas ${icon} text-xl"></i>
                <div class="flex-1">
                    <p class="text-sm font-medium">${message}</p>
                </div>
                <button onclick="this.parentElement.remove()" class="hover:opacity-70">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            document.getElementById('notificationContainer').appendChild(notification);
            
            // Auto remove after 5 seconds
            setTimeout(() => {
                notification.remove();
            }, 5000);
        }

        // Appointment Management
        let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

        function saveAppointments() {
            localStorage.setItem('appointments', JSON.stringify(appointments));
        }

        function generateAppointmentId() {
            return 'APT' + Date.now().toString(36).toUpperCase();
        }

        function formatDate(dateString) {
            const options = { year: 'numeric', month: 'long', day: 'numeric' };
            return new Date(dateString).toLocaleDateString(undefined, options);
        }

        function formatTime(timeString) {
            const [hours, minutes] = timeString.split(':');
            const hour = parseInt(hours);
            const ampm = hour >= 12 ? 'PM' : 'AM';
            const displayHour = hour % 12 || 12;
            return `${displayHour}:${minutes} ${ampm}`;
        }

        function createAppointmentCard(appointment) {
            const statusColors = {
                'confirmed': 'bg-green-100 text-green-800',
                'pending': 'bg-yellow-100 text-yellow-800',
                'cancelled': 'bg-red-100 text-red-800'
            };

            const statusTexts = {
                'confirmed': 'Confirmed',
                'pending': 'Pending',
                'cancelled': 'Cancelled'
            };

            return `
                <div class="appointment-card border rounded-lg p-4 hover:shadow-md transition" style="border-color: var(--border)" data-id="${appointment.id}">
                    <button class="cancel-btn" onclick="cancelAppointment('${appointment.id}')" title="Cancel Appointment">
                        <i class="fas fa-times"></i>
                    </button>
                    <div class="flex justify-between items-start mb-2">
                        <div>
                            <p class="font-semibold">Dr. ${appointment.doctorName}</p>
                            <p style="color: var(--text-secondary)">${appointment.specialty}</p>
                        </div>
                        <span class="${statusColors[appointment.status]} text-xs px-2 py-1 rounded">${statusTexts[appointment.status]}</span>
                    </div>
                    <div style="color: var(--text-secondary)">
                        <p><i class="fas fa-calendar mr-2"></i>${formatDate(appointment.date)}</p>
                        <p><i class="fas fa-clock mr-2"></i>${formatTime(appointment.time)}</p>
                        <p><i class="fas fa-phone mr-2"></i>${appointment.phone}</p>
                    </div>
                    ${appointment.status === 'confirmed' ? `
                        <button class="mt-3 font-medium hover:underline" style="color: var(--accent)">
                            <i class="fas fa-video mr-1"></i>Join Video Call
                        </button>
                    ` : ''}
                </div>
            `;
        }

        function displayAppointments() {
            const appointmentsList = document.getElementById('appointmentsList');
            if (appointments.length === 0) {
                appointmentsList.innerHTML = '<p style="color: var(--text-secondary)" class="text-center py-4">No appointments booked yet.</p>';
                return;
            }

            // Sort appointments by date and time
            const sortedAppointments = appointments.sort((a, b) => {
                const dateA = new Date(a.date + ' ' + a.time);
                const dateB = new Date(b.date + ' ' + b.time);
                return dateA - dateB;
            });

            appointmentsList.innerHTML = sortedAppointments.map(appointment => createAppointmentCard(appointment)).join('');
        }

        function cancelAppointment(appointmentId) {
            if (confirm('Are you sure you want to cancel this appointment?')) {
                appointments = appointments.filter(apt => apt.id !== appointmentId);
                saveAppointments();
                displayAppointments();
                showNotification('Appointment cancelled successfully', 'info');
            }
        }

        // Appointment Form Handler
        document.getElementById('appointmentForm').addEventListener('submit', (e) => {
            e.preventDefault();
            
            const formData = {
                id: generateAppointmentId(),
                patientName: document.getElementById('patientName').value,
                phone: document.getElementById('patientPhone').value,
                village: document.getElementById('patientVillage').value,
                specialty: document.getElementById('appointmentSpecialty').value,
                date: document.getElementById('appointmentDate').value,
                symptoms: document.getElementById('appointmentSymptoms').value,
                status: 'pending',
                doctorName: 'To be assigned',
                time: '10:00' // Default time
            };

            appointments.push(formData);
            saveAppointments();
            displayAppointments();
            
            showNotification('Your appointment has been successfully booked! You will receive a call soon.', 'success');
            e.target.reset();
        });

        // Doctor Filter
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                // Update button styles
                document.querySelectorAll('.filter-btn').forEach(b => {
                    b.classList.remove('btn-primary');
                    b.style.backgroundColor = 'var(--bg-secondary)';
                    b.style.border = '1px solid var(--border)';
                });
                btn.classList.add('btn-primary');
                btn.style.backgroundColor = '';
                btn.style.border = '';
                
                // Filter doctors
                const filter = btn.dataset.filter;
                document.querySelectorAll('.doctor-card').forEach(card => {
                    if (filter === 'all' || card.dataset.category.includes(filter)) {
                        card.style.display = 'block';
                    } else {
                        card.style.display = 'none';
                    }
                });
            });
        });

        // Theme Toggle
        const themeToggle = document.getElementById('themeToggle');
        const html = document.documentElement;
        
        // Check for saved theme preference or default to light
        const currentTheme = localStorage.getItem('theme') || 'light';
        html.setAttribute('data-theme', currentTheme);
        
        themeToggle.addEventListener('click', () => {
            const theme = html.getAttribute('data-theme');
            const newTheme = theme === 'light' ? 'dark' : 'light';
            
            html.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            
            showNotification(
                newTheme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled', 
                'info'
            );
        });

        // Simulate real-time updates
        setInterval(() => {
            const notifications = [
                'New doctor came online',
                'Your appointment has been confirmed',
                'Medicine delivery is on the way',
                'Health camp date has been changed'
            ];
            
            if (Math.random() > 0.8) {
                const randomNotification = notifications[Math.floor(Math.random() * notifications.length)];
                showNotification(randomNotification, 'info');
            }
        }, 30000); // Every 30 seconds

        // Initialize
        document.addEventListener('DOMContentLoaded', () => {
            displayAppointments();
            showNotification('Welcome to Nabha Telemedicine!', 'success');
        });
    </script>