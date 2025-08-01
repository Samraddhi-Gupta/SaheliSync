// Global variables
        let currentMode = 'voice-chat';
        let isRecording = false;
        let recognition = null;
        let synthesis = window.speechSynthesis;
        let currentStep = 0;
        let userProfile = {};
        
        // Conversation flow
        const conversationFlow = [
            "Hi there! I'm Saheli, your AI roommate matching assistant. What's your name? 😊",
            "Nice to meet you, {name}! Are you more of an introvert or extrovert?",
            "Got it! Do you smoke or drink alcohol?",
            "What's your preferred budget range for accommodation?",
            "What city are you looking for accommodation in?",
            "Perfect! Let me find some matches for you... 🔍"
        ];

        // Initialize speech recognition
        function initSpeechRecognition() {
            if ('webkitSpeechRecognition' in window) {
                recognition = new webkitSpeechRecognition();
                recognition.continuous = false;
                recognition.interimResults = false;
                recognition.lang = 'en-IN';

                recognition.onstart = function() {
                    isRecording = true;
                    document.getElementById('mic-btn').classList.add('recording');
                    showStatus('Listening...', 'listening');
                };

                recognition.onresult = function(event) {
                    const transcript = event.results[0][0].transcript;
                    addMessage(transcript, 'user');
                    processUserInput(transcript);
                };

                recognition.onerror = function(event) {
                    console.error('Speech recognition error:', event.error);
                    hideStatus();
                };

                recognition.onend = function() {
                    isRecording = false;
                    document.getElementById('mic-btn').classList.remove('recording');
                    hideStatus();
                };
            } else {
                console.warn('Speech recognition not supported');
            }
        }

        // Text-to-speech function
        function speak(text) {
            if (currentMode === 'chat-chat') return;
            
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = 'en-IN';
            utterance.rate = 0.9;
            utterance.pitch = 1.1;
            
            utterance.onstart = function() {
                showStatus('Saheli is speaking...', 'speaking');
            };
            
            utterance.onend = function() {
                hideStatus();
            };
            
            synthesis.speak(utterance);
        }

        // Mode management
        function setMode(mode) {
            currentMode = mode;
            document.querySelectorAll('.toggle-btn').forEach(btn => btn.classList.remove('active'));
            document.getElementById(mode + '-btn').classList.add('active');
        }

        // Voice recording toggle
        function toggleVoiceRecording() {
            if (!recognition) {
                alert('Speech recognition not supported in your browser');
                return;
            }

            if (isRecording) {
                recognition.stop();
            } else {
                recognition.start();
            }
        }

        // Add message to chat
        function addMessage(text, sender) {
            const messagesContainer = document.getElementById('chat-messages');
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${sender}`;
            
            const bubbleDiv = document.createElement('div');
            bubbleDiv.className = 'message-bubble';
            bubbleDiv.textContent = text;
            
            messageDiv.appendChild(bubbleDiv);
            messagesContainer.appendChild(messageDiv);
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        // Process user input
        function processUserInput(input) {
            // Store user responses
            switch(currentStep) {
                case 0:
                    userProfile.name = input;
                    break;
                case 1:
                    userProfile.personality = input;
                    break;
                case 2:
                    userProfile.habits = input;
                    break;
                case 3:
                    userProfile.budget = input;
                    break;
                case 4:
                    userProfile.city = input;
                    break;
            }

            currentStep++;
            
            if (currentStep < conversationFlow.length - 1) {
                setTimeout(() => {
                    let nextQuestion = conversationFlow[currentStep];
                    if (userProfile.name) {
                        nextQuestion = nextQuestion.replace('{name}', userProfile.name);
                    }
                    addMessage(nextQuestion, 'saheli');
                    speak(nextQuestion);
                }, 1000);
            } else {
                // Show matching results
                setTimeout(() => {
                    const finalMessage = conversationFlow[currentStep];
                    addMessage(finalMessage, 'saheli');
                    speak(finalMessage);
                    
                    setTimeout(() => {
                        showMatchingResults();
                    }, 3000);
                }, 1000);
            }
        }

        // Send message function
        function sendMessage() {
            const input = document.getElementById('chat-input');
            const message = input.value.trim();
            
            if (message) {
                addMessage(message, 'user');
                processUserInput(message);
                input.value = '';
            }
        }

        // Handle enter key press
        function handleKeyPress(event) {
            if (event.key === 'Enter') {
                sendMessage();
            }
        }

        // Show status indicator
        function showStatus(message, type) {
            const indicator = document.getElementById('status-indicator');
            indicator.textContent = message;
            indicator.className = `status-indicator status-${type}`;
            indicator.classList.remove('hidden');
        }

        // Hide status indicator
        function hideStatus() {
            document.getElementById('status-indicator').classList.add('hidden');
        }

        // Show matching results
        function showMatchingResults() {
            const resultsSection = document.getElementById('results-section');
            const resultsContainer = document.getElementById('results-container');
            
            // Simulate matching logic
            const hasMatches = Math.random() > 0.3; // 70% chance of matches
            
            if (hasMatches) {
                const matches = [
                    { name: 'Priya Sharma', profession: 'Software Engineer', compatibility: '95%', city: 'Bangalore', avatar: '👩‍💻' },
                    { name: 'Ananya Gupta', profession: 'Marketing Manager', compatibility: '88%', city: 'Mumbai', avatar: '👩‍💼' },
                    { name: 'Kavya Reddy', profession: 'Graphic Designer', compatibility: '82%', city: 'Hyderabad', avatar: '👩‍🎨' }
                ];

                resultsContainer.innerHTML = `
                    <h2>Great news! We found ${matches.length} perfect matches for you! 🎉</h2>
                    <div class="match-cards">
                        ${matches.map((match, index) => `
                            <div class="match-card" style="animation-delay: ${index * 0.2}s">
                                <div class="match-avatar">${match.avatar}</div>
                                <h3>${match.name}</h3>
                                <p>${match.profession}</p>
                                <p>📍 ${match.city}</p>
                                <div class="compatibility">${match.compatibility} Compatible</div>
                            </div>
                        `).join('')}
                    </div>
                `;

                // Show confetti animation
                createConfetti();
                
                // Animate cards
                setTimeout(() => {
                    document.querySelectorAll('.match-card').forEach(card => {
                        card.classList.add('show');
                    });
                }, 500);

            } else {
                resultsContainer.innerHTML = `
                    <div class="no-match">
                        <h2>We're still looking for your perfect match! 🔍</h2>
                        <p>Don't worry, we'll reach out as soon as we find someone compatible with your preferences.</p>
                        <div class="phone-input">
                            <input type="tel" placeholder="Enter your phone number" id="phone-number">
                            <button class="btn btn-primary" onclick="submitPhoneNumber()">Notify Me</button>
                        </div>
                    </div>
                `;
            }

            resultsSection.style.display = 'block';
            resultsSection.scrollIntoView({ behavior: 'smooth' });
        }

        // Create confetti animation
        function createConfetti() {
            const confettiContainer = document.createElement('div');
            confettiContainer.className = 'confetti';
            document.body.appendChild(confettiContainer);

            const colors = ['#FFB5A7', '#C8A2C8', '#F7CAC9', '#F4A6CD'];
            
            for (let i = 0; i < 50; i++) {
                const confettiPiece = document.createElement('div');
                confettiPiece.className = 'confetti-piece';
                confettiPiece.style.left = Math.random() * 100 + '%';
                confettiPiece.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confettiPiece.style.animationDelay = Math.random() * 3 + 's';
                confettiContainer.appendChild(confettiPiece);
            }

            setTimeout(() => {
                document.body.removeChild(confettiContainer);
            }, 3000);
        }

        // Submit phone number
        function submitPhoneNumber() {
            const phoneNumber = document.getElementById('phone-number').value;
            if (phoneNumber) {
                alert('Thank you! We\'ll notify you when we find a match.');
                // Here you would typically send the phone number to your backend
                console.log('Phone number submitted:', phoneNumber);
            }
        }

        // Scroll to chat section
        function scrollToChat() {
            document.getElementById('chat-section').scrollIntoView({ behavior: 'smooth' });
        }

        // Start voice chat
        function startVoiceChat() {
            scrollToChat();
            setTimeout(() => {
                if (recognition) {
                    recognition.start();
                }
            }, 1000);
        }

        // Initialize the application
        document.addEventListener('DOMContentLoaded', function() {
            initSpeechRecognition();
            
            // Add initial greeting with speech
            setTimeout(() => {
                speak(conversationFlow[0]);
            }, 1000);
        });