import React, { useState, useEffect, useRef, useCallback, createContext, useContext } from 'react';
// NOTE: Chart.js and jsPDF are assumed to be loaded via CDN into the global scope (window.Chart, window.jspdf)

// Access global Chart object after CDN load
const Chart = window.Chart; 

// --- Application Configuration & Mock Data ---

// <--- !!! IMPORTANT: API KEY PRESERVED !!! --->
const apiKey = "AIzaSyBWAWj8jHBzo6TtVaBy5az9uVI-DzoAcAY"; 
const CONSULTATION_FEE = 300; // Fixed Fee

const MOCK_DOCTORS = [
    // --- General Practice ---
    { 
        id: 'dr_sara', 
        name: 'Dr. Sara Ali', 
        gender: 'Female',
        specialty: 'General Practice', 
        availability: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20] 
    },
    { 
        id: 'dr_william', 
        name: 'Dr. William Turner', 
        gender: 'Male',
        specialty: 'General Practice', 
        availability: [9, 10, 11, 12, 14, 15, 16] 
    },
    { 
        id: 'dr_emily_gp', 
        name: 'Dr. Emily Blunt', 
        gender: 'Female',
        specialty: 'General Practice', 
        availability: [8, 9, 10, 11, 14, 15] 
    },
    { 
        id: 'dr_john_gp', 
        name: 'Dr. John Smith', 
        gender: 'Male',
        specialty: 'General Practice', 
        availability: [10, 11, 12, 16, 17, 18] 
    },

    // --- Pediatrics ---
    { id: 'dr_mike', name: 'Dr. Mike Chang', gender: 'Male', specialty: 'Pediatrics', availability: [14, 15, 16, 17, 18] },
    { id: 'dr_sophia', name: 'Dr. Sophia Liu', gender: 'Female', specialty: 'Pediatrics', availability: [8, 9, 10, 11, 12] },
    { id: 'dr_lucas', name: 'Dr. Lucas Brown', gender: 'Male', specialty: 'Pediatrics', availability: [9, 11, 13, 15] },
    { id: 'dr_ava', name: 'Dr. Ava Martin', gender: 'Female', specialty: 'Pediatrics', availability: [10, 12, 14, 16] },
    
    // --- Dermatology ---
    { id: 'dr_elena', name: 'Dr. Elena Rossi', gender: 'Female', specialty: 'Dermatology', availability: [10, 11, 12, 13, 14, 15, 16, 17] },
    { id: 'dr_mark', name: 'Dr. Mark Lee', gender: 'Male', specialty: 'Dermatology', availability: [9, 10, 11, 14, 15] },
    { id: 'dr_chloe', name: 'Dr. Chloe Kim', gender: 'Female', specialty: 'Dermatology', availability: [8, 12, 16, 17] },
    { id: 'dr_ryan', name: 'Dr. Ryan Garcia', gender: 'Male', specialty: 'Dermatology', availability: [11, 13, 15, 18] },
    
    // --- Cardiology ---
    { id: 'dr_chen', name: 'Dr. David Chen', gender: 'Male', specialty: 'Cardiology', availability: [8, 9, 10, 11, 12, 14, 15, 16] },
    { 
        id: 'dr_rakesh', 
        name: 'Dr. N.Rakesh', 
        gender: 'Male',
        specialty: 'Cardiology', 
        availability: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17] 
    },
    { id: 'dr_sarah_c', name: 'Dr. Sarah Connor', gender: 'Female', specialty: 'Cardiology', availability: [9, 11, 14, 16] },
    { id: 'dr_james_b', name: 'Dr. James Bond', gender: 'Male', specialty: 'Cardiology', availability: [10, 12, 15, 17] },
    
    // --- Mental Health ---
    { id: 'dr_anya', name: 'Dr. Anya Sharma', gender: 'Female', specialty: 'Mental Health', availability: [11, 12, 13, 14, 15, 16, 17, 18, 19] },
    { id: 'dr_bruce', name: 'Dr. Bruce Banner', gender: 'Male', specialty: 'Mental Health', availability: [9, 10, 14, 15] },
    { id: 'dr_diana', name: 'Dr. Diana Prince', gender: 'Female', specialty: 'Mental Health', availability: [8, 12, 16, 18] },
    { id: 'dr_clark', name: 'Dr. Clark Kent', gender: 'Male', specialty: 'Mental Health', availability: [10, 13, 17, 19] },
    
    // --- Orthopedics ---
    { id: 'dr_james', name: 'Dr. James Wilson', gender: 'Male', specialty: 'Orthopedics', availability: [9, 10, 11, 14, 15, 16] },
    { id: 'dr_lara', name: 'Dr. Lara Croft', gender: 'Female', specialty: 'Orthopedics', availability: [8, 12, 15, 17] },
    { id: 'dr_nathan', name: 'Dr. Nathan Drake', gender: 'Male', specialty: 'Orthopedics', availability: [10, 13, 16, 18] },
    
    // --- Gynecology ---
    { id: 'dr_priya', name: 'Dr. Priya Patel', gender: 'Female', specialty: 'Gynecology', availability: [10, 11, 12, 13, 17, 18, 19] },
    { id: 'dr_linda', name: 'Dr. Linda Carter', gender: 'Female', specialty: 'Gynecology', availability: [9, 14, 16, 18] },
    { id: 'dr_rose', name: 'Dr. Rose Tyler', gender: 'Female', specialty: 'Gynecology', availability: [8, 12, 15, 17] },
    { id: 'dr_martha', name: 'Dr. Martha Jones', gender: 'Female', specialty: 'Gynecology', availability: [11, 13, 16, 19] },
    
    // --- Neurology ---
    { id: 'dr_robert', name: 'Dr. Robert Fox', gender: 'Male', specialty: 'Neurology', availability: [8, 9, 10, 11, 12] },
    { id: 'dr_stephen', name: 'Dr. Stephen Strange', gender: 'Male', specialty: 'Neurology', availability: [13, 14, 15, 16] },
    { id: 'dr_jean', name: 'Dr. Jean Grey', gender: 'Female', specialty: 'Neurology', availability: [9, 12, 15, 17] },
    { id: 'dr_charles', name: 'Dr. Charles Xavier', gender: 'Male', specialty: 'Neurology', availability: [10, 14, 18] },
    
    // --- ENT ---
    { id: 'dr_emily_ent', name: 'Dr. Emily White', gender: 'Female', specialty: 'ENT', availability: [13, 14, 15, 16, 17, 18] },
    { id: 'dr_greg', name: 'Dr. Gregory House', gender: 'Male', specialty: 'ENT', availability: [9, 11, 14] },
    { id: 'dr_lisa', name: 'Dr. Lisa Cuddy', gender: 'Female', specialty: 'ENT', availability: [10, 12, 15, 17] },
    { id: 'dr_eric', name: 'Dr. Eric Foreman', gender: 'Male', specialty: 'ENT', availability: [8, 13, 16] },
];

const featuresData = [ 
    { 
        icon: '💬',
        title: 'On-Demand Consultations',
        description: 'Get instant access to a network of certified doctors from the comfort of your home, anytime you need. Skip the waiting room and connect directly with a healthcare professional.'
    },
    { 
        icon: '🔒',
        title: 'Secure & Private',
        description: 'Your privacy is our priority. All consultations, messages, and patient data are fully encrypted and protected with industry-leading security protocols.'
    },
    { 
        icon: '📁',
        title: 'Digital Health Records',
        description: 'Access your complete medical history, prescriptions, lab results, and consultation notes anytime, anywhere. Your health information, organized and at your fingertips.'
    },
    { 
        icon: '🔄',
        title: 'Seamless Integration',
        description: 'Easily book follow-up appointments, receive digital prescriptions sent directly to your pharmacy, and get referrals through the platform for a connected care experience.'
    },
    { 
        icon: '💰',
        title: 'Time & Cost Efficient',
        description: 'Save valuable time and money by reducing travel and eliminating waiting room queues. VirtualCare Connect makes quality healthcare more affordable and convenient for everyone.'
    }
 ];
const processStepsData = [ 
    {
        icon: '🗓️',
        title: 'Schedule an Appointment',
        description: 'Browse through our list of certified doctors, view their specialities and availability, and book a virtual consultation slot that works for you.'
    },
    {
        icon: '💻',
        title: 'Join the Consultation',
        description: 'At the scheduled time, you\'ll receive a notification. Simply click the link to join a secure, high-quality video call with your chosen doctor.'
    },
    {
        icon: '📝',
        title: 'Receive Digital Care',
        description: 'During the consultation, the doctor will assess your condition, provide a professional diagnosis, and issue a digital prescription or a specialist referral if needed.'
    },
    {
        icon: '💾',
        title: 'Access Your Records',
        description: 'After your appointment, all consultation notes, prescriptions, and follow-up instructions are automatically and securely saved to your digital health record for future access.'
    }
 ];
const dashboardData = { 
    'q1': { waitTime: [8, 45] }, // Data: [VirtualCare Connect, In-Person Clinic]
    'q2': { waitTime: [7, 48] },
    'q3': { waitTime: [6, 50] },
    'q4': { waitTime: [5, 52] }
 };
const waitTimeLabels = ['VirtualCare Connect', 'In-Person Clinic'];
const chartColors = { waitTime: ['#14B8A6', '#64748B'] };


// --- UPDATED CHALLENGE DETAIL DATA with thematic Unsplash images ---
const CHALLENGE_DETAILS = [
    {
        id: 'longWaitTimes',
        icon: '⏳',
        title: 'The Burden of Long Wait Times',
        summary: "Traditional clinics often suffer from scheduling inefficiencies, leading to extended periods of waiting—sometimes hours—before a patient can see a doctor. This wastes patient time and can delay necessary care, causing significant frustration.",
        // Thematic image: Clock/Waiting area/Time lapse
        image: "https://images.unsplash.com/photo-1579684462100-343054179377?auto=format&fit=crop&q=80&w=1200", 
        detailedContent: [
            { type: 'heading', text: 'Impact on Patient Life' },
            { type: 'paragraph', text: 'Extended waiting periods require patients to take significant time off work or school, incurring lost wages or academic disruption. For chronic or minor issues, the hassle often outweighs the perceived benefit of the visit.' },
            { type: 'heading', text: 'The VirtualCare Connect Solution' },
            { type: 'paragraph', text: 'Our platform tackles this by providing **real-time doctor availability** and **instant booking confirmations**. Our average consultation wait time is less than 10 minutes, eliminating physical queues entirely and respecting your schedule.' }
        ]
    },
    {
        id: 'travelHassle',
        icon: '🚗',
        title: 'Overcoming Travel and Time Hassle',
        summary: "Commuting to a healthcare provider involves traffic, fuel costs, and often difficulties finding parking. For those with mobility issues or living in remote areas, this logistical challenge can be a major barrier to accessing care.",
        // Thematic image: Home care/Laptop on couch/Comfort
        image: "https://images.unsplash.com/photo-1538330768222-1d54e48b8b3d?auto=format&fit=crop&q=80&w=1200", 
        detailedContent: [
            { type: 'heading', text: 'Hidden Costs of Travel' },
            { type: 'paragraph', text: 'Beyond the financial cost, travel increases stress and the risk of exposure to illness. It prevents timely follow-ups and specialist visits, especially if the specialist is far away.' },
            { type: 'heading', text: 'The VirtualCare Connect Solution' },
            { type: 'paragraph', text: 'Since all consultations are virtual (video or chat), travel is **completely eliminated**. You can connect from your living room, workplace, or anywhere with internet access, drastically improving continuity and ease of care.' }
        ]
    },
    {
        id: 'complexRecordKeeping',
        icon: '📋',
        title: 'Simplifying Complex Record Keeping',
        summary: "Patients often struggle to keep track of physical prescriptions, lab results, specialist notes, and past diagnoses. Misplaced records can lead to diagnostic delays, medication errors, and redundant tests.",
        // Thematic image: Digital health record/Screen data
        image: "https://images.unsplash.com/photo-1588691517441-3d7589d3167f?auto=format&fit=crop&q=80&w=1200",
        detailedContent: [
            { type: 'heading', text: 'Risks of Paper Records' },
            { type: 'paragraph', text: 'Relying on paper increases the chance of data loss, incomplete history, and poor communication between different healthcare providers involved in the patient’s care.' },
            { type: 'heading', text: 'The VirtualCare Connect Solution' },
            { type: 'paragraph', text: 'Our platform uses a **secure digital health record system**. All prescriptions, summaries, and history are automatically saved and instantly accessible to both you and your approved doctors, ensuring accuracy and comprehensive care.' }
        ]
    },
    {
        id: 'limitedSpecialistAccess',
        icon: '🗺️',
        title: 'Bridging Limited Specialist Access',
        summary: "Geographical limitations or high demand often mean long waiting lists to see specialists (e.g., cardiologists, dermatologists), particularly in rural or low-density urban areas, delaying critical specialized treatment.",
        // Thematic image: Global connectivity/Digital doctor consult
        image: "https://images.unsplash.com/photo-1582794503792-564552467d01?auto=format&fit=crop&q=80&w=1200", 
        detailedContent: [
            { type: 'heading', text: 'The Access Gap' },
            { type: 'paragraph', text: 'Patients in remote locations may need to travel hundreds of kilometers or wait months to see the required expert, severely impacting their health outcomes.' },
            { type: 'heading', text: 'The VirtualCare Connect Solution' },
            { type: 'paragraph', text: 'We offer a **nationwide network of certified specialists**. By removing the physical location barrier, patients gain immediate access to the necessary specialized care, enabling faster diagnoses and treatment plans via virtual consultations.' }
        ]
    },
];

// --- Helper to Download Receipt (PDF) ---
const getDayName = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00'); 
    return d.toLocaleDateString('en-US', { weekday: 'long' });
};

const downloadReceipt = (booking) => {
    // Using window.jspdf loaded from CDN
    if (!window.jspdf) {
        // Use console.log instead of alert
        console.log("PDF Generator is initializing. Please wait a few seconds and try again.");
        return;
    }

    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const paymentDate = new Date().toLocaleString();

    // --- Header ---
    doc.setFontSize(22);
    doc.setTextColor(0, 128, 128); // Teal color
    doc.text("VirtualCare Connect", 105, 20, null, null, "center");
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text("Official Payment Receipt", 105, 30, null, null, "center");

    // --- Divider ---
    doc.setLineWidth(0.5);
    doc.line(20, 35, 190, 35);

    // --- Transaction Info ---
    doc.setFontSize(12);
    doc.text(`Transaction ID: ${booking.transactionId}`, 20, 50);
    doc.text(`Date of Payment: ${paymentDate}`, 20, 60);
    doc.text(`Status: PAID (Success)`, 20, 70);

    // --- Patient Details ---
    doc.setFillColor(240, 240, 240);
    doc.rect(20, 80, 170, 10, 'F');
    doc.setFont("helvetica", "bold");
    doc.text("Patient Details", 25, 87);
    
    doc.setFont("helvetica", "normal");
    doc.text(`Name: ${booking.fullName}`, 20, 100);
    doc.text(`Age: ${booking.age || 'N/A'}`, 120, 100);
    doc.text(`Contact: ${booking.username}`, 20, 110);

    // --- Doctor Details ---
    doc.setFillColor(240, 240, 240);
    doc.rect(20, 125, 170, 10, 'F');
    doc.setFont("helvetica", "bold");
    doc.text("Doctor Details", 25, 132);

    doc.setFont("helvetica", "normal");
    doc.text(`Doctor: ${booking.doctorName}`, 20, 145);
    doc.text(`Specialty: ${booking.specialty}`, 20, 155);

    // --- Appointment Details ---
    doc.setFillColor(240, 240, 240);
    doc.rect(20, 170, 170, 10, 'F');
    doc.setFont("helvetica", "bold");
    doc.text("Appointment Details", 25, 177);

    doc.setFont("helvetica", "normal");
    doc.text(`Date: ${booking.date}`, 20, 190);
    doc.text(`Day: ${getDayName(booking.date)}`, 120, 190);
    doc.text(`Time: ${booking.time}`, 20, 200);
    doc.text(`Mode: ${booking.consultationType || 'Video Call'}`, 20, 210);
    doc.text(`Language: ${booking.language || 'English'}`, 120, 210);

    // --- Footer Fee ---
    doc.setLineWidth(1);
    doc.line(20, 225, 190, 225);
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(`Total Paid: Rs. ${booking.fee || CONSULTATION_FEE}`, 190, 235, null, null, "right");

    doc.setFontSize(10);
    doc.setFont("helvetica", "italic");
    doc.setTextColor(100);
    doc.text("Note: Refunds are processed within 5-7 business days for cancellations made 24hrs prior.", 105, 250, null, null, "center");

    // Save the PDF
    doc.save(`Receipt_${booking.transactionId}.pdf`);
};

// --- Global Data Context ---

const DataContext = createContext();

// Mock Database Service to simulate network calls (Replacing localStorage)
const MockDatabaseService = {
    // Simulated network delay
    delay: (ms = 500) => new Promise(resolve => setTimeout(resolve, ms)),

    // --- User Management ---
    getRegisteredUsers: async () => {
        await MockDatabaseService.delay(100); 
        return JSON.parse(localStorage.getItem('registeredUsers') || '[]');
    },
    registerUser: async (newUser) => {
        await MockDatabaseService.delay();
        const users = await MockDatabaseService.getRegisteredUsers();

        if (users.some(u => u.username === newUser.username)) {
            return { success: false, message: 'Username (Contact/Email) already exists.' };
        }
        
        users.push(newUser);
        localStorage.setItem('registeredUsers', JSON.stringify(users));
        return { success: true, message: 'Registration successful.' };
    },
    loginUser: async (username, password) => {
        await MockDatabaseService.delay(700);
        const users = await MockDatabaseService.getRegisteredUsers();
        const user = users.find(u => u.username === username);

        if (user) {
            if (user.password === password) {
                return { success: true, user: { ...user } };
            }
        }
        return { success: false, message: 'Invalid username or password.' };
    },

    // --- Booking Management ---
    getBookings: async () => {
        await MockDatabaseService.delay(100);
        const bookings = JSON.parse(localStorage.getItem('bookings') || '[]');
        return Array.isArray(bookings) ? bookings : [];
    },
    saveBooking: async (newBooking) => {
        await MockDatabaseService.delay(600);
        const bookings = await MockDatabaseService.getBookings();
        bookings.unshift(newBooking); 
        localStorage.setItem('bookings', JSON.stringify(bookings));
        return { success: true };
    },
    // Update Operation
    confirmBooking: async (bookingId) => {
        await MockDatabaseService.delay(300);
        const bookings = await MockDatabaseService.getBookings();
        const index = bookings.findIndex(b => String(b.id) === String(bookingId));
        
        if (index !== -1) {
            const doctorName = bookings[index].doctorName;
            bookings[index].status = `Confirmed by Dr. ${doctorName}`; 
            bookings[index].confirmedAt = new Date().toLocaleString();
            localStorage.setItem('bookings', JSON.stringify(bookings));
            return { success: true, updatedBooking: bookings[index], doctorName };
        }
        return { success: false };
    },
    // Delete Operation (Cancel) - FIXED LOGIC
    cancelBooking: async (bookingId) => {
        await MockDatabaseService.delay(300);
        let bookings = await MockDatabaseService.getBookings();
        const initialLength = bookings.length;
        
        // Use strict string comparison to ensure IDs match
        bookings = bookings.filter(b => String(b.id) !== String(bookingId));
        
        if (bookings.length < initialLength) {
            localStorage.setItem('bookings', JSON.stringify(bookings));
            return { success: true };
        }
        console.error("Cancel failed. Booking ID not found in DB:", bookingId);
        return { success: false, message: 'Booking not found.' };
    }
};

const DataProvider = ({ children }) => {
    const [allBookings, setAllBookings] = useState([]);
    const [doctors] = useState(MOCK_DOCTORS);
    const [isDataLoaded, setIsDataLoaded] = useState(false);
    const [registeredUsers, setRegisteredUsers] = useState([]);
    const [challenges] = useState(CHALLENGE_DETAILS); // Expose challenges

    // Load initial data on mount
    useEffect(() => {
        const loadInitialData = async () => {
            // FIX: Ensure MockDatabaseService is directly used here
            // The object is defined globally/before the component, so direct reference should work.
            const [bookings, users] = await Promise.all([
                MockDatabaseService.getBookings(),
                MockDatabaseService.getRegisteredUsers()
            ]);
            setAllBookings(bookings);
            setRegisteredUsers(users);
            setIsDataLoaded(true);
        };
        loadInitialData();
    }, []);

    const submitNewBooking = async (bookingData) => {
        const newBooking = {
            id: Date.now(),
            ...bookingData,
            status: 'Pending Doctor Confirmation', 
            requestedAt: new Date().toLocaleDateString('en-US', { dateStyle: 'medium' })
        };
        const result = await MockDatabaseService.saveBooking(newBooking);
        if (result.success) {
            setAllBookings(prev => [newBooking, ...prev]);
        }
        return result.success;
    };

    const confirmBooking = async (bookingId) => {
        const result = await MockDatabaseService.confirmBooking(bookingId);
        if (result.success) {
            setAllBookings(prev => prev.map(booking => 
                String(booking.id) === String(bookingId) ? { ...booking, status: result.updatedBooking.status, confirmedAt: result.updatedBooking.confirmedAt } : booking
            ));
        }
        return result;
    };

    // New Cancel function for CRUD Delete
    const cancelBooking = async (bookingId) => {
        const result = await MockDatabaseService.cancelBooking(bookingId);
        if (result.success) {
            setAllBookings(prev => prev.filter(booking => String(booking.id) !== String(bookingId)));
        }
        return result;
    };

    const value = {
        allBookings,
        doctors,
        isDataLoaded,
        registeredUsers, 
        submitNewBooking,
        confirmBooking,
        cancelBooking, // Exposed to context
        authService: MockDatabaseService,
        featuresData,
        processStepsData,
        dashboardData,
        waitTimeLabels,
        chartColors,
        challenges, // Add challenges data
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

const useData = () => useContext(DataContext);
const useAuth = () => {
    const context = useContext(DataContext);
    const storedUser = JSON.parse(localStorage.getItem('currentUser'));
    const [currentUser] = useState(storedUser ? { ...storedUser, role: storedUser.role || 'patient' } : null);
    return { ...context, currentUser };
};


// --- Utility Functions for AI/TTS ---

const GEMINI_MODEL = 'gemini-2.5-flash-preview-09-2025';
const TTS_MODEL = 'gemini-2.5-flash-preview-tts';

async function callGeminiApi(prompt, model = GEMINI_MODEL) {
    if (!apiKey) return "Error: API Key is required for AI functionality.";
    
    // --- Implementation of Exponential Backoff for API Calls ---
    const maxRetries = 3;
    let currentRetry = 0;
    
    while (currentRetry < maxRetries) {
        try {
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
            const payload = {
                contents: [{ parts: [{ text: prompt }] }],
                tools: [{ "google_search": {} }],
            };
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.status === 429) { // Rate limit error
                currentRetry++;
                const delay = Math.pow(2, currentRetry) * 1000 + Math.random() * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
                continue; // Retry the request
            }

            const result = await response.json();
            
            if (response.ok) {
                return result?.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
            } else {
                throw new Error(result.error?.message || `API error: ${response.status}`);
            }
            
        } catch (error) {
            console.error(`Gemini API call failed on attempt ${currentRetry + 1}:`, error);
            currentRetry++;
            if (currentRetry >= maxRetries) {
                return "Error: Could not connect to the AI service after multiple retries.";
            }
            const delay = Math.pow(2, currentRetry) * 1000 + Math.random() * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    return "Error: Could not connect to the AI service.";
}


async function callTtsApi(prompt) {
    if (!apiKey) {
        console.error("TTS failed: API Key is missing.");
        return null;
    }
    
    // --- Implementation of Exponential Backoff for API Calls ---
    const maxRetries = 3;
    let currentRetry = 0;
    
    while (currentRetry < maxRetries) {
        try {
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${TTS_MODEL}:generateContent?key=${apiKey}`;
            const payload = {
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: {
                    responseModalities: ["AUDIO"],
                    speechConfig: {
                        voiceConfig: {
                            prebuiltVoiceConfig: { voiceName: "Kore" }
                        }
                    }
                },
            };

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (response.status === 429) { // Rate limit error
                currentRetry++;
                const delay = Math.pow(2, currentRetry) * 1000 + Math.random() * 1000;
                await new Promise(resolve => setTimeout(resolve, delay));
                continue; // Retry the request
            }
            
            const result = await response.json();

            if (response.ok) {
                const part = result?.candidates?.[0]?.content?.parts?.[0];
                const audioData = part?.inlineData?.data;
                const mimeType = part?.inlineData?.mimeType;

                if (audioData && mimeType && mimeType.startsWith("audio/")) {
                    const sampleRateMatch = mimeType.match(/rate=(\d+)/);
                    const sampleRate = sampleRateMatch ? parseInt(sampleRateMatch[1], 10) : 16000;
                    const pcmData = base64ToArrayBuffer(audioData);
                    const pcm16 = new Int16Array(pcmData);
                    const wavBlob = pcmToWav(pcm16, sampleRate);
                    return URL.createObjectURL(wavBlob);
                }
            } else {
                throw new Error(result.error?.message || `API error: ${response.status}`);
            }

        } catch (error) {
            console.error(`TTS API call failed on attempt ${currentRetry + 1}:`, error);
            currentRetry++;
            if (currentRetry >= maxRetries) {
                break; // Stop retrying after max attempts
            }
            const delay = Math.pow(2, currentRetry) * 1000 + Math.random() * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
    return null;
}

function base64ToArrayBuffer(base64) {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
}

function pcmToWav(pcmData, sampleRate) {
    const pcm16 = pcmData;
    const numChannels = 1;
    const bitsPerSample = 16;
    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
    const blockAlign = numChannels * (bitsPerSample / 8);

    const buffer = new ArrayBuffer(44 + pcm16.length * 2);
    const view = new DataView(buffer);
    let offset = 0;

    const writeString = (view, offset, string) => {
        for (let i = 0; i < string.length; i++) {
            view.setUint8(offset + i, string.charCodeAt(i));
        }
    };

    writeString(view, offset, 'RIFF'); offset += 4;
    view.setUint32(offset, 36 + pcm16.length * 2, true); offset += 4;
    writeString(view, offset, 'WAVE'); offset += 4;
    view.setUint32(offset, 16, true); offset += 4;
    view.setUint16(offset, 1, true); offset += 2;
    view.setUint16(offset, numChannels, true); offset += 2;
    view.setUint32(offset, sampleRate, true); offset += 4;
    view.setUint32(offset, byteRate, true); offset += 4;
    view.setUint16(offset, blockAlign, true); offset += 2;
    view.setUint16(offset, bitsPerSample, true); offset += 2;
    writeString(view, offset, 'data'); offset += 4;
    view.setUint32(offset, pcm16.length * 2, true); offset += 4;

    for (let i = 0; i < pcm16.length; i++) {
        view.setInt16(offset + i * 2, pcm16[i], true);
    }

    return new Blob([view], { type: 'audio/wav' });
}


// --- Helper function for checking call access (NEW) ---

/**
 * Checks if the current time is within the acceptable window to join the call.
 * Access is allowed from 5 minutes BEFORE the scheduled time up until 60 minutes AFTER.
 * @param {string} dateString - YYYY-MM-DD
 * @param {string} timeString - HH:MM (24-hour format, e.g., 14:00)
 * @returns {boolean} True if the user can join, otherwise false.
 */
const canJoinCall = (dateString, timeString) => {
    if (!dateString || !timeString) return false;
    
    // Combine date and time string: "YYYY-MM-DDTHH:MM:00"
    const appointmentTime = new Date(`${dateString}T${timeString}:00`);
    if (isNaN(appointmentTime)) return false;

    const now = new Date();

    // 1. Calculate start window: 5 minutes before appointment
    const joinStartTime = new Date(appointmentTime.getTime() - (5 * 60 * 1000)); 

    // 2. Calculate end window: 60 minutes after appointment
    const joinEndTime = new Date(appointmentTime.getTime() + (60 * 60 * 1000));

    // Check if current time falls within the window [joinStartTime, joinEndTime]
    return now >= joinStartTime && now <= joinEndTime;
};


// --- Authentication Components ---

const RegistrationForm = ({ setView }) => {
    // Access doctors list to populate the dropdown
    const { authService, doctors } = useData();
    const [formData, setFormData] = useState({ fullName: '', contact: '', password: '', confirmPassword: '', role: 'patient', age: '' });
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const validateContact = (contact, role) => {
        const gmailRegex = /^[^\s@]+@gmail\.com$/;
        const phoneRegex = /^\d{10}$/;

        if (role === 'patient') {
            if (phoneRegex.test(contact) || gmailRegex.test(contact)) {
                 return { isValid: true };
            }
        } 
        else if (role === 'doctor') {
            if (gmailRegex.test(contact)) {
                return { isValid: true };
            }
        }
        return { isValid: false };
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage('');
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        const { fullName, contact, password, confirmPassword, role, age } = formData;

        if (!fullName || !contact || !password || !confirmPassword || !role || !age) {
            setMessage('Please fill in all fields including age.');
            return;
        }
        if (password.length < 6) {
            setMessage('Password must be at least 6 characters long.');
            return;
        }
        if (password !== confirmPassword) {
            setMessage('Passwords do not match.');
            return;
        }
        
        const contactValidation = validateContact(contact, role);

        if (!contactValidation.isValid) {
            if (role === 'patient') {
                setMessage('Invalid contact: Enter a 10-digit phone number OR a valid email ending in @gmail.com.');
            } else { // Doctor
                setMessage('Invalid email: Please enter a professional email address ending in @gmail.com.');
            }
            return;
        }
        
        setIsLoading(true);
        const newUser = { fullName, username: contact, password, role, age };
        const result = await authService.registerUser(newUser);
        setIsLoading(false);

        if (result.success) {
            setMessage(`Registration successful as ${role}. Redirecting to login...`);
            setTimeout(() => setView('login'), 2000);
        } else {
            setMessage(result.message);
        }
    };

    const inputClass = "w-full p-3 bg-white/20 text-white border border-white/30 rounded-lg placeholder-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400 transition";
    const radioClass = "form-radio h-5 w-5 text-teal-500 bg-white/30 border-white/50 focus:ring-teal-400 cursor-pointer";

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-900 bg-[url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center p-4">
            <div className="w-full max-w-md relative">
                
                <div className="bg-black/40 backdrop-blur-lg p-8 rounded-xl shadow-2xl shadow-teal-500/30 space-y-6 border border-white/20">
                    
                    <div className="text-center mb-4">
                        <span className="text-3xl font-bold text-teal-400">⚕️ VirtualCare Connect</span>
                    </div>
                    
                    <h2 className="text-3xl font-bold text-center text-white">Secure Registration</h2>
                    <p className="text-center text-slate-200">Create your account to access quality virtual healthcare.</p>
                    
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="pt-2">
                            <label className="block text-slate-200 font-medium mb-2">YOU ARE A:</label>
                            <div className="flex space-x-8">
                                <label className="inline-flex items-center text-white cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="role" 
                                        value="patient" 
                                        checked={formData.role === 'patient'} 
                                        onChange={handleChange} 
                                        className={radioClass} 
                                        disabled={isLoading}
                                    />
                                    <span className="ml-2">Patient</span>
                                </label>
                                <label className="inline-flex items-center text-white cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="role" 
                                        value="doctor" 
                                        checked={formData.role === 'doctor'} 
                                        onChange={handleChange} 
                                        className={radioClass} 
                                        disabled={isLoading}
                                    />
                                    <span className="ml-2">Doctor</span>
                                </label>
                            </div>
                        </div>

                        {/* CONDITIONAL INPUT: If Doctor, show dropdown to select exact name. If Patient, show text input */}
                        {formData.role === 'doctor' ? (
                            <div className="relative">
                                <select 
                                    name="fullName" 
                                    value={formData.fullName} 
                                    onChange={handleChange} 
                                    className={`${inputClass} appearance-none bg-white/20 text-white`} 
                                    disabled={isLoading}
                                >
                                    <option value="" className="text-black">Select Your Doctor Profile</option>
                                    {doctors.map(doc => (
                                        <option key={doc.id} value={doc.name} className="text-black">
                                            {doc.name} ({doc.gender}) ({doc.specialty})
                                        </option>
                                    ))}
                                </select>
                                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-white">
                                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                                </div>
                            </div>
                        ) : (
                            <input type="text" name="fullName" placeholder="Full Name" value={formData.fullName} onChange={handleChange} className={inputClass} disabled={isLoading} />
                        )}

                        <input type="number" name="age" placeholder="Age" value={formData.age} onChange={handleChange} className={inputClass} disabled={isLoading} />
                        <input type="text" name="contact" placeholder={formData.role === 'patient' ? "10-digit Phone or Email (@gmail.com)" : "Professional Email (@gmail.com required)"} value={formData.contact} onChange={handleChange} className={inputClass} disabled={isLoading} />
                        <input type="password" name="password" placeholder="Choose Password (min 6 chars)" value={formData.password} onChange={handleChange} className={inputClass} disabled={isLoading} />
                        <input type="password" name="confirmPassword" placeholder="Confirm Password" value={formData.confirmPassword} onChange={handleChange} className={inputClass} disabled={isLoading} />
                        
                        <button type="submit" className="w-full bg-teal-600 text-white p-3 rounded-lg font-semibold hover:bg-teal-500 transition shadow-lg shadow-teal-500/50 disabled:opacity-50 flex items-center justify-center" disabled={isLoading}>
                            {isLoading ? <span className="flex items-center"><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Registering...</span> : 'Register Account'}
                        </button>
                    </form>
                    
                    {message && (
                        <div className={`p-3 rounded-lg text-center font-medium ${message.includes('successful') ? 'bg-green-800/50 text-green-200 border border-green-500/50' : 'bg-red-800/50 text-red-200 border border-red-500/50'}`}>
                            {message}
                        </div>
                    )}
                    
                    <p className="text-center text-slate-200 pt-4">
                        Already registered? 
                        <button onClick={() => setView('login')} className="text-teal-400 font-medium hover:text-teal-200 ml-1" disabled={isLoading}>
                            Login here.
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};

const generateCaptcha = () => {
    return Math.floor(100000 + Math.random() * 900000).toString(); // Generates a random 6-digit number string
};

const LoginForm = ({ setIsAuthenticated, setCurrentUser, setView }) => {
    const { authService } = useData();
    const [formData, setFormData] = useState({ username: '', password: '', role: 'patient' });
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    
    // CAPTCHA State
    const [captchaCode, setCaptchaCode] = useState(generateCaptcha());
    const [captchaInput, setCaptchaInput] = useState('');

    const refreshCaptcha = () => {
        setCaptchaCode(generateCaptcha());
        setCaptchaInput(''); // Clear user input on refresh
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage('');
    };
    
    const handleCaptchaChange = (e) => {
        setCaptchaInput(e.target.value);
        setMessage('');
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        
        // CAPTCHA Validation
        if (captchaInput !== captchaCode) {
            setMessage('CAPTCHA verification failed. Please try again.');
            refreshCaptcha(); // Refresh CAPTCHA on failure
            return;
        }

        setIsLoading(true);
        const result = await authService.loginUser(formData.username, formData.password);
        setIsLoading(false);

        if (result.success) {
            // Role Validation
            if (result.user.role !== formData.role) {
                setMessage(`Role mismatch: This account is registered as a ${result.user.role}, but you selected ${formData.role}.`);
                return;
            }

            localStorage.setItem('currentUser', JSON.stringify(result.user));
            setCurrentUser(result.user);
            setIsAuthenticated(true);
            
            setView('main');
        } else {
            setMessage(result.message);
            refreshCaptcha(); // Refresh CAPTCHA on login failure
        }
    };
    
    const inputClass = "w-full p-3 bg-white/20 text-white border border-white/30 rounded-lg placeholder-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-400 transition";
    const radioClass = "form-radio h-5 w-5 text-teal-500 bg-white/30 border-white/50 focus:ring-teal-400 cursor-pointer";

    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-900 bg-[url('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1920&q=80')] bg-cover bg-center p-4">
            <div className="w-full max-w-md relative">
                
                <button 
                    onClick={() => setView('register')} 
                    className="absolute -top-12 left-0 text-white/80 hover:text-teal-400 font-medium flex items-center transition"
                    disabled={isLoading}
                >
                    <span className="text-xl mr-1">&larr;</span> Back to Registration
                </button>

                <div className="bg-black/40 backdrop-blur-lg p-8 rounded-xl shadow-2xl shadow-teal-500/30 space-y-6 border border-white/20">
                    
                    <div className="text-center mb-4">
                        <span className="text-3xl font-bold text-teal-400">⚕️ VirtualCare Connect</span>
                    </div>
                    
                    <h2 className="text-3xl font-bold text-center text-white">Access Portal</h2>
                    <p className="text-center text-slate-200">Log in to continue your secure virtual consultation.</p>
                    
                    <form onSubmit={handleLogin} className="space-y-4">
                        
                        {/* ROLE SELECTION RADIO BUTTONS */}
                        <div className="pt-2">
                            <label className="block text-slate-200 font-medium mb-2">LOGIN AS:</label>
                            <div className="flex space-x-8 justify-center">
                                <label className="inline-flex items-center text-white cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="role" 
                                        value="patient" 
                                        checked={formData.role === 'patient'} 
                                        onChange={handleChange} 
                                        className={radioClass} 
                                        disabled={isLoading}
                                    />
                                    <span className="ml-2">Patient</span>
                                </label>
                                <label className="inline-flex items-center text-white cursor-pointer">
                                    <input 
                                        type="radio" 
                                        name="role" 
                                        value="doctor" 
                                        checked={formData.role === 'doctor'} 
                                        onChange={handleChange} 
                                        className={radioClass} 
                                        disabled={isLoading}
                                    />
                                    <span className="ml-2">Doctor</span>
                                </label>
                            </div>
                        </div>

                        <input type="text" name="username" placeholder="Contact/Email (Username)" value={formData.username} onChange={handleChange} className={inputClass} disabled={isLoading} />
                        <input type="password" name="password" placeholder="Password" value={formData.password} onChange={handleChange} className={inputClass} disabled={isLoading} />
                        
                        {/* CAPTCHA IMPLEMENTATION (STYLED - Confusion Style) */}
                        <div className="space-y-2 pt-2">
                            <label className="block text-slate-200 font-medium">Security Check</label>
                            <div 
                                className="flex items-center space-x-3"
                                // Apply a slight shear/skew to the entire captcha container
                                style={{ transform: `skewX(${Math.random() * 4 - 2}deg)` }}
                            >
                                {/* CAPTCHA Display Box - Enhanced Styling */}
                                <div className="flex-shrink-0 flex items-center justify-center w-32 h-12 bg-white text-slate-900 text-xl font-extrabold rounded-lg select-none tracking-widest border-2 border-teal-500 shadow-inner overflow-hidden relative">
                                    {/* Map over characters to apply rotation, color, and shadow */}
                                    {captchaCode.split('').map((char, index) => {
                                        // Random rotation between -8deg and +8deg for "confusion"
                                        const rotation = Math.random() * 16 - 8;
                                        // Alternate colors for more visual noise
                                        const color = index % 2 === 0 ? '#0D9488' : '#334155'; // teal-600 vs slate-700
                                        return (
                                            <span 
                                                key={index} 
                                                style={{ 
                                                    transform: `rotate(${rotation}deg)`,
                                                    textShadow: '1px 1px 3px rgba(0, 0, 0, 0.4)',
                                                    color: color,
                                                    display: 'inline-block',
                                                    padding: '0 1px' 
                                                }}
                                                className="text-2xl"
                                            >
                                                {char}
                                            </span>
                                        );
                                    })}
                                </div>
                                <button 
                                    type="button" 
                                    onClick={refreshCaptcha} 
                                    className="flex-shrink-0 p-3 bg-white/20 text-teal-400 rounded-lg hover:bg-white/30 transition"
                                    disabled={isLoading}
                                    title="Refresh CAPTCHA"
                                >
                                    <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M15.311 5.922a.75.75 0 0 0-.53.22L12.5 8.441l-.97-.971a.75.75 0 1 0-1.06 1.06l1.5 1.5a.75.75 0 0 0 1.06 0l3-3a.75.75 0 0 0-.53-1.289Z" clipRule="evenodd" />
                                        <path fillRule="evenodd" d="M10 2.5a7.5 7.5 0 0 0-7.24 9.878l.065.176.01.026v.005l.006.015.004.01a7.5 7.5 0 0 0 14.338-.288c.03-.131.06-.263.09-.395l.005-.018.003-.008v-.004l.011-.034.025-.06.002-.006a7.5 7.5 0 0 0 .193-.574c.005-.02.01-.04.015-.062a7.5 7.5 0 0 0 .142-.515l.001-.002.001-.004a7.5 7.5 0 0 0 .093-.412V10a.75.75 0 0 0-1.5 0V10a6 6 0 1 1-12 0v-.005l-.001-.006a6 6 0 0 1 1.08-3.411c.21-.35.454-.67.727-.962a.75.75 0 0 0-.919-1.114A7.5 7.5 0 0 0 10 2.5Z" clipRule="evenodd" />
                                    </svg>
                                </button>
                            </div>
                            <input 
                                type="text" 
                                name="captchaInput" 
                                placeholder="Enter the 6-digit code above" 
                                value={captchaInput} 
                                onChange={handleCaptchaChange} 
                                className={inputClass} 
                                disabled={isLoading}
                                maxLength="6"
                                inputMode="numeric"
                            />
                        </div>
                        
                        <button type="submit" className="w-full bg-teal-600 text-white p-3 rounded-lg font-semibold hover:bg-teal-500 transition shadow-lg shadow-teal-500/50 disabled:opacity-50 flex items-center justify-center" disabled={isLoading}>
                            {isLoading ? <span className="flex items-center"><svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> Authenticating...</span> : 'Secure Login'}
                        </button>
                    </form>
                    {message && (
                        <div className={`p-3 rounded-lg text-center font-medium ${message.includes('CAPTCHA') ? 'bg-red-800/50 text-red-200 border border-red-500/50' : 'bg-red-800/50 text-red-200 border border-red-500/50'}`}>
                            {message}
                        </div>
                    )}

                    {/* NEW ADDITION: Bottom Link back to Registration */}
                    <p className="text-center text-slate-300 pt-4">
                        Don't have an account? 
                        <button onClick={() => setView('register')} className="text-teal-400 font-medium hover:text-teal-200 ml-1" disabled={isLoading}>
                            Register here.
                        </button>
                    </p>
                </div>
            </div>
        </div>
    );
};


// --- Consultation Booking Component (Patient Only) ---

const ConsultationBookingPage = ({ setView }) => {
    const { doctors, submitNewBooking } = useData();
    const { currentUser } = useAuth();
    const [bookingDetails, setBookingDetails] = useState({
        specialty: '',
        doctorId: '',
        date: '',
        time: '',
        consultationType: 'Video Call', // Default value
        language: 'English', // Added Language Default
    });
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [paymentProcessing, setPaymentProcessing] = useState(false);
    const [paymentComplete, setPaymentComplete] = useState(false);
    const [receiptData, setReceiptData] = useState(null);
    
    // Comprehensive list of hours (00:00 to 23:00)
    const allAvailableHours = Array.from({ length: 24 }, (_, i) => `${i < 10 ? '0' : ''}${i}:00`);

    // Helper to get today's date in YYYY-MM-DD format
    const getTodayDate = () => {
        const d = new Date();
        const year = d.getFullYear();
        const month = `${d.getMonth() + 1}`.padStart(2, '0');
        const day = `${d.getDate()}`.padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    // Helper to format time label (e.g., 14:00 -> 02:00 PM)
    const formatTimeLabel = (timeStr) => {
        const [hourStr, minute] = timeStr.split(':');
        const hour = parseInt(hourStr, 10);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const h12 = hour % 12 || 12;
        const formattedTime = `${h12 < 10 ? '0' : ''}${h12}:${minute} ${ampm}`;

        let period = 'Night';
        if (hour >= 5 && hour < 12) period = 'Morning';
        else if (hour >= 12 && hour < 17) period = 'Afternoon';
        else if (hour >= 17 && hour < 21) period = 'Evening';

        return `${formattedTime} (${period})`;
    };

    // Helper to get day name from date string
    const getDayName = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        // Note: Creating a date from "YYYY-MM-DD" acts as UTC. 
        // To be safe for local display, we can append T00:00 or parse components.
        // Simple approach:
        const d = new Date(dateStr + 'T00:00:00');
        return d.toLocaleDateString('en-US', { weekday: 'long' });
    };

    const specialties = [...new Set(doctors.map(d => d.specialty))];
    const filteredDoctors = doctors.filter(d => d.specialty === bookingDetails.specialty);

    const getDoctorAvailableTimes = () => {
        const doctor = doctors.find(d => d.id === bookingDetails.doctorId);
        let availableTimes = allAvailableHours;

        if (doctor) {
            const doctorHours = doctor.availability.map(h => 
                `${h < 10 ? '0' : ''}${h}:00`
            );
            availableTimes = allAvailableHours.filter(time => doctorHours.includes(time));
        }

        // Filter out past times if the selected date is today
        if (bookingDetails.date === getTodayDate()) {
            const currentHour = new Date().getHours();
            availableTimes = availableTimes.filter(timeStr => {
                const hour = parseInt(timeStr.split(':')[0], 10);
                // Allow current hour, assuming appointment starts at the minute mark
                return hour > currentHour || (hour === currentHour && new Date().getMinutes() < 55); 
            });
        }

        return availableTimes;
    };

    const handleChange = (e) => {
        setBookingDetails({ ...bookingDetails, [e.target.name]: e.target.value });
        setMessage('');
    };

    useEffect(() => {
        setBookingDetails(prev => ({ ...prev, doctorId: '', time: '' }));
        setPaymentComplete(false); // Reset payment if specialty changes (new booking)
        setReceiptData(null);
    }, [bookingDetails.specialty]);

    const handleCancelBeforePayment = () => {
        // Reset form state and go back to main dashboard or reset fields
        setBookingDetails({
            specialty: '',
            doctorId: '',
            date: '',
            time: '',
            consultationType: 'Video Call',
            language: 'English',
        });
        setMessage('Booking process aborted.');
        // Optionally: setView('main');
    };

    const handlePayment = async () => {
        if (!bookingDetails.specialty || !bookingDetails.doctorId || !bookingDetails.date || !bookingDetails.time) {
            setMessage('Please fill in all booking details before paying.');
            return;
        }
        
        setPaymentProcessing(true);
        // Simulate payment gateway delay
        setTimeout(async () => {
            setPaymentProcessing(false);
            setPaymentComplete(true);
            
            const doctorName = doctors.find(d => d.id === bookingDetails.doctorId)?.name || 'Unknown Doctor';
            const transactionId = 'TXN' + Math.floor(Math.random() * 1000000000);
            
            const fullBookingData = { 
                ...bookingDetails, 
                doctorName,
                fullName: currentUser.fullName, 
                username: currentUser.username,
                age: currentUser.age, // PASSING AGE TO BOOKING
                fee: CONSULTATION_FEE,
                isPaid: true,
                transactionId: transactionId
            };
            
            setReceiptData(fullBookingData); // For receipt display/download
            
            // Submit booking immediately after payment
            const success = await submitNewBooking(fullBookingData);

            if (success) {
                setMessage('✅ Payment Successful! Appointment Confirmed.');
                // Clear form? Or let user see receipt? Let's keep receipt visible.
            } else {
                setMessage('Payment successful, but booking failed. Please contact support.');
            }
        }, 2000);
    };
    
    const inputClass = "w-full p-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 transition";

    return (
        <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
            <div className="max-w-4xl mx-auto bg-white p-6 sm:p-10 rounded-xl shadow-2xl">
                <div className="relative h-40 w-full mb-8 rounded-xl overflow-hidden shadow-md">
                    <img src="https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1200&q=80" alt="Consultation Banner" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-teal-900/40 flex items-center justify-center">
                        <h2 className="text-3xl font-bold text-white drop-shadow-md">Schedule Your Appointment</h2>
                    </div>
                </div>

                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-2xl font-extrabold text-teal-600">📅 New Booking</h1>
                    <button 
                        onClick={() => setView('main')} 
                        className="text-slate-600 hover:text-slate-900 font-medium px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition"
                        disabled={isLoading || paymentProcessing}
                    >
                        &larr; Back to Main
                    </button>
                </div>

                <p className="mb-8 text-slate-500">Select your required specialty and preferred doctor/slot. Payment is required to confirm.</p>

                {/* Payment Success View */}
                {paymentComplete && receiptData ? (
                    <div className="bg-green-50 border border-green-200 p-8 rounded-xl text-center space-y-4">
                        <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
                            <svg className="h-10 w-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                        </div>
                        <h3 className="text-2xl font-bold text-green-800">Payment Successful!</h3>
                        <p className="text-green-700">Your appointment has been confirmed. A receipt has been generated.</p>
                        
                        <div className="bg-white p-4 rounded-lg shadow-sm border border-slate-200 max-w-sm mx-auto text-left space-y-2 text-sm text-slate-600">
                            <p><strong>Transaction ID:</strong> {receiptData.transactionId}</p>
                            <p><strong>Amount Paid:</strong> ₹{receiptData.fee}</p>
                            <p><strong>Doctor:</strong> {receiptData.doctorName}</p>
                            <p><strong>Date:</strong> {receiptData.date} at {formatTimeLabel(receiptData.time)}</p>
                        </div>

                        <div className="flex justify-center gap-4 mt-6">
                            <button 
                                onClick={() => downloadReceipt(receiptData)}
                                className="bg-teal-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-teal-700 transition shadow-md flex items-center"
                            >
                                📥 Download Receipt
                            </button>
                            <button 
                                onClick={() => setView('history')}
                                className="bg-slate-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-slate-700 transition shadow-md"
                            >
                                Go to Bookings
                            </button>
                        </div>
                    </div>
                ) : (
                <form className="space-y-6">
                    <div>
                        <label htmlFor="specialty" className="block text-sm font-medium text-slate-700 mb-1">Medical Specialty</label>
                        <div className="flex items-center gap-4">
                            <select id="specialty" name="specialty" value={bookingDetails.specialty} onChange={handleChange} required className={inputClass} disabled={isLoading || paymentProcessing}>
                                <option value="">Select a Specialty</option>
                                {specialties.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            {bookingDetails.specialty && (
                                <span className="whitespace-nowrap text-sm font-bold text-teal-600 bg-teal-50 px-3 py-2 rounded-lg border border-teal-200">
                                    Fee: ₹{CONSULTATION_FEE}
                                </span>
                            )}
                        </div>
                    </div>

                    {bookingDetails.specialty && (
                        <div>
                            <label htmlFor="doctorId" className="block text-sm font-medium text-slate-700 mb-1">Choose Doctor</label>
                            <select id="doctorId" name="doctorId" value={bookingDetails.doctorId} onChange={handleChange} required className={inputClass} disabled={isLoading || paymentProcessing}>
                                <option value="">Select a Doctor</option>
                                {filteredDoctors.map(d => (
                                    <option key={d.id} value={d.id}>
                                        {d.name} ({d.gender}) ({d.specialty})
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label htmlFor="date" className="block text-sm font-medium text-slate-700 mb-1">Preferred Date</label>
                            <div className="flex items-center gap-4">
                                <input 
                                    type="date" 
                                    id="date" 
                                    name="date" 
                                    min={getTodayDate()} // Restrict to current date and future
                                    value={bookingDetails.date} 
                                    onChange={handleChange} 
                                    required 
                                    className={inputClass} 
                                    disabled={isLoading || paymentProcessing} 
                                />
                                {bookingDetails.date && (
                                    <span className="text-teal-700 font-medium whitespace-nowrap bg-teal-50 px-3 py-2 rounded-lg border border-teal-100">
                                        {getDayName(bookingDetails.date)}
                                    </span>
                                )}
                            </div>
                        </div>
                        <div>
                            <label htmlFor="time" className="block text-sm font-medium text-slate-700 mb-1">Preferred Time Slot</label>
                            <select id="time" name="time" value={bookingDetails.time} onChange={handleChange} required className={inputClass} disabled={isLoading || paymentProcessing || !bookingDetails.doctorId}>
                                <option value="">Select Time</option>
                                {getDoctorAvailableTimes().map(time => (
                                    <option key={time} value={time}>{formatTimeLabel(time)}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* CONSULTATION TYPE DROPDOWN */}
                        <div>
                            <label htmlFor="consultationType" className="block text-sm font-medium text-slate-700 mb-1">Consultation Mode</label>
                            <select 
                                id="consultationType" 
                                name="consultationType" 
                                value={bookingDetails.consultationType} 
                                onChange={handleChange} 
                                className={inputClass}
                                disabled={isLoading || paymentProcessing}
                            >
                                <option value="Video Call">Video Call</option>
                                <option value="Audio Call">Audio Call</option>
                                <option value="Chat Consultation">Chat Consultation</option>
                            </select>
                        </div>
                        {/* NEW LANGUAGE SELECTION DROPDOWN */}
                        <div>
                            <label htmlFor="language" className="block text-sm font-medium text-slate-700 mb-1">Preferred Language</label>
                            <select 
                                id="language" 
                                name="language" 
                                value={bookingDetails.language} 
                                onChange={handleChange} 
                                className={inputClass}
                                disabled={isLoading || paymentProcessing}
                            >
                                <option value="English">English</option>
                                <option value="Hindi">Hindi</option>
                                <option value="Telugu">Telugu</option>
                            </select>
                        </div>
                    </div>
                    
                    {message && !paymentComplete && (
                        <div className={`p-4 rounded-lg text-center font-semibold bg-red-100 text-red-700`}>
                            {message}
                        </div>
                    )}

                    <div className="flex flex-col gap-4">
                        <button 
                            type="button" 
                            onClick={handlePayment}
                            className="w-full bg-teal-600 text-white p-4 rounded-lg font-bold text-lg hover:bg-teal-700 transition shadow-lg flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed" 
                            disabled={paymentProcessing || isLoading}
                        >
                            {paymentProcessing ? (
                                <span className="flex items-center">
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg> 
                                    Processing Payment...
                                </span>
                            ) : (
                                `Pay ₹${CONSULTATION_FEE} & Book Appointment`
                            )}
                        </button>
                        
                        {/* CANCEL BUTTON - Only visible before payment is complete */}
                        {!paymentComplete && (
                        <button 
                            type="button"
                            onClick={handleCancelBeforePayment}
                            className="w-full bg-red-100 text-red-700 border border-red-200 p-3 rounded-lg font-semibold hover:bg-red-200 transition"
                            disabled={paymentProcessing || isLoading}
                        >
                            Cancel Appointment Process
                        </button>
                        )}
                    </div>
                </form>
                )}
            </div>
        </div>
    );
};

// --- Bookings History Component (Patient Only) ---

const BookingsHistoryPage = ({ setView }) => {
    const { allBookings, cancelBooking } = useData(); 
    const { currentUser } = useAuth(); 
    const userBookings = allBookings.filter(b => b.username === currentUser.username);
    const [processingId, setProcessingId] = useState(null);

    const formatDateDetails = (dateString) => {
        if (!dateString) return { dayName: 'N/A', fullDate: 'N/A' };
        const date = new Date(dateString + 'T00:00:00'); 
        if (isNaN(date)) return { dayName: 'Invalid', fullDate: 'Invalid Date' };
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        const fullDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        return { dayName, fullDate };
    };

    // Helper to format time label (e.g., 14:00 -> 02:00 PM) for display in history
    const formatTimeLabel = (timeStr) => {
        if (!timeStr) return '';
        const [hour, minute] = timeStr.split(':');
        const h = parseInt(hour, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12 < 10 ? '0' : ''}${h12}:${minute} ${ampm}`;
    };

    const handleCancel = async (bookingId, isPaid) => {
        const confirmMessage = isPaid 
            ? "You are about to cancel a PAID appointment. The consultation fee of ₹300 will be refunded to your source account within 5-7 business days. Do you want to proceed?"
            : "Are you sure you want to cancel this appointment?";

        // Replaced window.confirm with console log for immersive environment
        console.log(`Confirmation attempt: ${confirmMessage}`);
        
        // Simulating the user confirming the cancellation if it's pending confirmation (since we can't block execution)
        const userConfirmed = true; 
        
        if (!userConfirmed) return;
        
        setProcessingId(bookingId);
        // Ensure ID is treated as a string for cancellation logic consistency
        const result = await cancelBooking(String(bookingId));
        
        if (result.success) {
            if (isPaid) {
                console.log("Appointment cancelled successfully. Your refund has been initiated.");
            } else {
                console.log("Appointment cancelled successfully.");
            }
        } else {
            console.error("Failed to cancel: " + (result.message || "Unknown error"));
        }
        setProcessingId(null);
    };
    
    return (
        <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
            <div className="max-w-6xl mx-auto bg-white p-6 sm:p-10 rounded-xl shadow-2xl">
                <div className="relative h-40 w-full mb-8 rounded-xl overflow-hidden shadow-md">
                     <img src="https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=80" alt="History Banner" className="w-full h-full object-cover" />
                     <div className="absolute inset-0 bg-teal-900/50 flex items-center justify-center">
                        <h2 className="text-3xl font-bold text-white drop-shadow-md">My Medical Records</h2>
                     </div>
                </div>

                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h1 className="text-3xl font-extrabold text-teal-600">🕰️ Bookings History</h1>
                    <button onClick={() => setView('main')} className="text-slate-600 hover:text-slate-900 font-medium px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition">
                        &larr; Back to Main
                    </button>
                </div>

                <p className="mb-8 text-slate-500">View the status and details of your past and pending virtual care consultations.</p>
                
                {userBookings.length === 0 ? (
                    <div className="p-10 text-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
                        <p className="text-xl font-medium text-slate-600">You have no booked consultations yet.</p>
                        <button onClick={() => setView('booking')} className="mt-4 text-white bg-teal-600 px-5 py-2 rounded-lg font-semibold hover:bg-teal-700 transition shadow-md">
                            Book your first appointment!
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {userBookings.map((booking) => {
                            const { dayName, fullDate } = formatDateDetails(booking.date);
                            const isConfirmed = booking.status.includes('Confirmed');
                            const isJoinTime = isConfirmed && canJoinCall(booking.date, booking.time);
                            const callMode = booking.consultationType || 'Video Call';
                            const joinText = isJoinTime ? `🔴 Join ${callMode}` : `Join ${callMode}`;
                            
                            return (
                                <div key={booking.id} className="bg-slate-50 p-6 rounded-xl shadow-md flex justify-between items-start flex-wrap">
                                    <div className="space-y-1 w-full md:w-2/3">
                                        <p className="text-lg font-bold text-slate-900">Specialty: {booking.specialty}</p>
                                        <p className="text-md font-semibold text-slate-700">Doctor: {booking.doctorName}</p>
                                        <p className="text-slate-800 font-bold mt-2">
                                            Appointment Slot: <span className="text-teal-600">{dayName}, {fullDate} at {formatTimeLabel(booking.time)}</span>
                                        </p>
                                        <p className="text-sm font-medium text-slate-600">
                                            Consultation Type: <span className="font-bold">{callMode}</span>
                                        </p> 
                                        <p className="text-sm font-medium text-slate-600">Language: {booking.language || 'English'}</p>
                                        <p className="text-sm text-slate-500">Request Filed On: {booking.requestedAt}</p>
                                        {isConfirmed && <p className="text-xs text-slate-500 mt-1">{booking.status}</p>}
                                    </div>
                                    <div className="mt-4 md:mt-0 w-full md:w-1/3 text-right space-y-2">
                                        
                                        {booking.isPaid && (
                                            <span className="block mb-2 text-xs font-bold text-teal-600 bg-teal-50 px-2 py-1 rounded border border-teal-100 w-max ml-auto">
                                                Paid: ₹{booking.fee}
                                            </span>
                                        )}

                                        {isConfirmed ? (
                                            <span className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">✅ Confirmed</span>
                                        ) : (
                                            <span className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-yellow-100 text-yellow-800">⏳ {booking.status}</span>
                                        )}
                                        
                                        {/* NEW: JOIN BUTTON (Conditional Access) */}
                                        {isConfirmed && (
                                            <a 
                                                href={isJoinTime ? `#${callMode.toLowerCase().replace(/\s/g, '-')}-link` : '#'}
                                                onClick={(e) => { 
                                                    e.preventDefault(); 
                                                    if (isJoinTime) {
                                                        console.log(`Joining ${callMode} for patient: ${currentUser.fullName}!`);
                                                    } else {
                                                        console.log(`Too early/late to join. Access window is 5 min before to 60 min after appointment time.`);
                                                    }
                                                }}
                                                className={`w-full inline-flex justify-center items-center text-sm px-3 py-2 rounded-lg font-bold transition shadow-md 
                                                    ${isJoinTime ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse' : 'bg-slate-300 text-slate-600 cursor-not-allowed'}
                                                `}
                                                disabled={!isJoinTime}
                                            >
                                                {joinText}
                                            </a>
                                        )}
                                        
                                        {/* Download Receipt Button */}
                                        {booking.isPaid && (
                                            <button 
                                                onClick={() => downloadReceipt(booking)}
                                                className="w-full mt-2 text-teal-600 bg-white border border-teal-600 text-sm px-3 py-2 rounded-lg font-semibold hover:bg-teal-50 transition"
                                            >
                                                📥 Download Receipt
                                            </button>
                                        )}

                                        {/* CANCEL BUTTON */}
                                        <button 
                                            onClick={() => handleCancel(booking.id, booking.isPaid)}
                                            disabled={processingId === booking.id}
                                            className="w-full mt-2 bg-red-500 text-white text-sm px-3 py-2 rounded-lg font-semibold hover:bg-red-600 transition disabled:opacity-50"
                                        >
                                            {processingId === booking.id ? 'Cancelling...' : 'Cancel Appointment'}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

// --- NEW DOCTOR PAGES ---

const PatientBookingsPage = ({ setView }) => {
    const { allBookings, confirmBooking, cancelBooking } = useData();
    const [processingId, setProcessingId] = useState(null);
    const { currentUser } = useAuth();
    
    // NOTE: This page acts as the Doctor's dashboard for PENDING/CURRENT appointments.
    const doctorBookings = allBookings.filter(b => b.doctorName === currentUser.fullName);

    const formatDateDetails = (dateString) => {
        if (!dateString) return { dayName: 'N/A', fullDate: 'N/A' };
        const date = new Date(dateString + 'T00:00:00'); 
        if (isNaN(date)) return { dayName: 'Invalid', fullDate: 'Invalid Date' };
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        const fullDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        return { dayName, fullDate };
    };

    // Helper to format time label
    const formatTimeLabel = (timeStr) => {
        if (!timeStr) return '';
        const [hour, minute] = timeStr.split(':');
        const h = parseInt(hour, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12 < 10 ? '0' : ''}${h12}:${minute} ${ampm}`;
    };

    const handleConfirmBooking = async (bookingId, booking) => {
        const confirmMessage = (!booking.isPaid) 
            ? "WARNING: This booking has not been paid for. Confirm anyway?"
            : "Confirm appointment?";

        console.log(`Confirmation attempt: ${confirmMessage}`);
        const userConfirmed = true; // Assume confirmation for console-only approach

        if (!userConfirmed) return;

        setProcessingId(bookingId);
        const result = await confirmBooking(bookingId);
        if (result.success) {
            console.log(`Confirmed: ${booking.id}`);
        }
        setProcessingId(null);
    };

    const handleRejectBooking = async (bookingId, isPaid) => {
        let confirmMessage = "Reject and delete this booking request? This action is permanent.";
        if (isPaid) {
            confirmMessage = "WARNING: This appointment has been PAID. Rejecting will initiate a fee refund to the patient. Do you want to proceed with rejection?";
        }

        console.log(`Rejection attempt: ${confirmMessage}`);
        const userConfirmed = true; // Assume confirmation for console-only approach

        if (!userConfirmed) return;
        
        setProcessingId(bookingId);
        const result = await cancelBooking(bookingId);
        if (!result.success) {
            console.error("Failed to reject: " + (result.message || "Unknown error"));
        } else if (isPaid) {
             console.log("Appointment rejected. Refund initiated to patient.");
        }
        setProcessingId(null);
    };

    return (
        <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
            <div className="max-w-6xl mx-auto bg-white p-6 sm:p-10 rounded-xl shadow-2xl">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h1 className="text-3xl font-extrabold text-teal-600">👨‍⚕️ Patient Bookings Portal</h1>
                    <button onClick={() => setView('main')} className="text-slate-600 hover:text-slate-900 font-medium px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition">
                        &larr; Back to Main
                    </button>
                </div>

                <p className="mb-8 text-slate-500">Review and confirm all patient appointment requests assigned to you.</p>

                {doctorBookings.length === 0 ? (
                    <div className="p-10 text-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
                        <p className="text-xl font-medium text-slate-600">No patient bookings found assigned to you ({currentUser.fullName}).</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {doctorBookings.map((booking) => {
                            const { dayName, fullDate } = formatDateDetails(booking.date);
                            const isConfirmed = booking.status.includes('Confirmed');
                            const isJoinTime = isConfirmed && canJoinCall(booking.date, booking.time); // NEW CHECK
                            const callMode = booking.consultationType || 'Video Call';
                            const joinText = isJoinTime ? `🔴 Join ${callMode}` : `Join ${callMode}`;

                            return (
                                <div key={booking.id} className="bg-white p-6 rounded-xl shadow-md border border-slate-200 flex justify-between items-start flex-wrap">
                                    <div className="space-y-1 w-full md:w-2/3">
                                        <p className="text-lg font-bold text-slate-900">Patient Name: {booking.fullName || 'N/A'} (Age: {booking.age || 'N/A'})</p>
                                        <p className="text-sm text-slate-600">Contact: {booking.username}</p>
                                        <p className="text-md font-semibold text-slate-700 mt-2">Specialty: {booking.specialty}</p>
                                        <p className="text-slate-800 font-bold">
                                            Slot: <span className="text-teal-600">{dayName}, {fullDate} at {formatTimeLabel(booking.time)}</span>
                                        </p>
                                        <p className="text-sm font-medium text-slate-600">
                                            Consultation Type: <span className="font-bold">{callMode}</span>
                                        </p>
                                        <p className="text-sm font-medium text-slate-600">Language: {booking.language || 'English'}</p>
                                        <p className="text-sm text-slate-500">Request Filed On: {booking.requestedAt}</p>
                                    </div>
                                    
                                    <div className="mt-4 md:mt-0 w-full md:w-1/3 text-right space-y-2">
                                        {booking.isPaid && (
                                            <span className="inline-block px-3 py-1 text-sm font-bold rounded-full bg-teal-100 text-teal-800">
                                                Paid: ₹{booking.fee}
                                            </span>
                                        )}
                                        {isConfirmed ? (
                                            <>
                                                <span className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-green-100 text-green-800">✅ {booking.status}</span>
                                                
                                                {/* NEW: JOIN BUTTON (Conditional Access) */}
                                                <a 
                                                    href={isJoinTime ? `#${callMode.toLowerCase().replace(/\s/g, '-')}-link` : '#'}
                                                    onClick={(e) => { 
                                                        e.preventDefault(); 
                                                        if (isJoinTime) {
                                                            console.log(`Doctor joining ${callMode} for patient: ${booking.fullName}!`);
                                                        } else {
                                                            console.log(`Too early/late to join. Access window is 5 min before to 60 min after appointment time.`);
                                                        }
                                                    }}
                                                    className={`w-full inline-flex justify-center items-center text-sm px-3 py-2 rounded-lg font-bold transition shadow-md mt-2 
                                                        ${isJoinTime ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse' : 'bg-slate-300 text-slate-600 cursor-not-allowed'}
                                                    `}
                                                    disabled={!isJoinTime}
                                                >
                                                    {joinText}
                                                </a>
                                            </>
                                        ) : (
                                            <>
                                                <span className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-yellow-100 text-yellow-800">⏳ {booking.status}</span>
                                                <div className="flex flex-col gap-2 mt-2">
                                                    <button
                                                        onClick={() => handleConfirmBooking(booking.id, booking)}
                                                        disabled={processingId === booking.id}
                                                        className="w-full bg-teal-600 text-white text-sm px-3 py-2 rounded-lg font-semibold hover:bg-teal-700 transition disabled:opacity-50"
                                                    >
                                                        {processingId === booking.id ? 'Processing...' : 'Confirm'}
                                                    </button>
                                                    <button
                                                        onClick={() => handleRejectBooking(booking.id, booking.isPaid)}
                                                        disabled={processingId === booking.id}
                                                        className="w-full bg-red-500 text-white text-sm px-3 py-2 rounded-lg font-semibold hover:bg-red-600 transition disabled:opacity-50"
                                                    >
                                                        Reject / Delete
                                                    </button>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

const AppointmentsHistoryPage = ({ setView }) => {
    const { allBookings } = useData();
    const { currentUser } = useAuth();
    // This page should ideally show COMPLETED appointments, but given the mock data structure, 
    // we filter for confirmed appointments here and include a dummy join button for consistency.
    const doctorAppointments = allBookings.filter(b => 
        b.doctorName === currentUser.fullName && b.status.includes('Confirmed')
    );

    const formatDateDetails = (dateString) => {
        if (!dateString) return { dayName: 'N/A', fullDate: 'N/A' };
        const date = new Date(dateString + 'T00:00:00'); 
        if (isNaN(date)) return { dayName: 'Invalid', fullDate: 'Invalid Date' };
        const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
        const fullDate = date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
        return { dayName, fullDate };
    };

    // Helper to format time label
    const formatTimeLabel = (timeStr) => {
        if (!timeStr) return '';
        const [hour, minute] = timeStr.split(':');
        const h = parseInt(hour, 10);
        const ampm = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 || 12;
        return `${h12 < 10 ? '0' : ''}${h12}:${minute} ${ampm}`;
    };

    return (
        <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
            <div className="max-w-6xl mx-auto bg-white p-6 sm:p-10 rounded-xl shadow-2xl">
                <div className="flex justify-between items-center mb-6 border-b pb-4">
                    <h1 className="text-3xl font-extrabold text-teal-600">📋 Appointments History</h1>
                    <button onClick={() => setView('main')} className="text-slate-600 hover:text-slate-900 font-medium px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition">
                        &larr; Back to Main
                    </button>
                </div>

                <p className="mb-8 text-slate-500">List of confirmed appointments you have attended or are scheduled to attend. (A virtual join button is enabled if the appointment is currently active).</p>

                {doctorAppointments.length === 0 ? (
                    <div className="p-10 text-center bg-slate-50 rounded-lg border-2 border-dashed border-slate-300">
                        <p className="text-xl font-medium text-slate-600">No confirmed appointments found in your history.</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {doctorAppointments.map((booking) => {
                            const { dayName, fullDate } = formatDateDetails(booking.date);
                            const isJoinTime = canJoinCall(booking.date, booking.time); // Check access
                            const callMode = booking.consultationType || 'Video Call';
                            const joinText = isJoinTime ? `🔴 Join ${callMode}` : `Join ${callMode}`;

                            return (
                                <div key={booking.id} className="bg-slate-50 p-6 rounded-xl shadow-md border-l-4 border-teal-500">
                                    <div className="flex justify-between items-start flex-wrap">
                                        <div className="space-y-1">
                                            <p className="text-lg font-bold text-slate-900">Patient: {booking.fullName || 'N/A'} (Age: {booking.age || 'N/A'})</p>
                                            <p className="text-sm text-slate-600">Contact: {booking.username}</p>
                                            <p className="text-sm text-slate-600 font-bold">
                                                Slot: <span className="text-teal-600">{dayName}, {fullDate} at {formatTimeLabel(booking.time)}</span>
                                            </p>
                                            <p className="text-xs text-slate-500 mt-1">Confirmed: {booking.confirmedAt}</p>
                                            <p className="text-xs text-slate-700 font-medium mt-1">Mode: {callMode}</p>
                                        </div>
                                        
                                        <div className="mt-4 md:mt-0 w-full md:w-1/3 text-right space-y-2">
                                            {/* NEW: JOIN BUTTON (Conditional Access) */}
                                            <a 
                                                href={isJoinTime ? `#${callMode.toLowerCase().replace(/\s/g, '-')}-link` : '#'}
                                                onClick={(e) => { 
                                                    e.preventDefault(); 
                                                    if (isJoinTime) {
                                                        console.log(`Doctor joining ${callMode} for patient: ${booking.fullName}!`);
                                                    } else {
                                                        console.log(`Too early/late to join. Access window is 5 min before to 60 min after appointment time.`);
                                                    }
                                                }}
                                                className={`w-full inline-flex justify-center items-center text-sm px-3 py-2 rounded-lg font-bold transition shadow-md 
                                                    ${isJoinTime ? 'bg-red-600 text-white hover:bg-red-700 animate-pulse' : 'bg-slate-300 text-slate-600 cursor-not-allowed'}
                                                `}
                                                disabled={!isJoinTime}
                                            >
                                                {joinText}
                                            </a>
                                            <span className="text-green-600 font-bold text-sm bg-green-100 px-3 py-1 rounded-full">Confirmed</span>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

// --- NEW COMPONENT: CHALLENGE DETAIL PAGE ---

const ChallengeDetailPage = ({ setView, challengeId }) => {
    const { challenges } = useData();
    const challenge = challenges.find(c => c.id === challengeId);

    if (!challenge) {
        return (
            <div className="min-h-screen bg-red-50 p-8 text-center">
                <h1 className="text-3xl font-bold text-red-700">Challenge Not Found</h1>
                <p className="mt-4 text-red-500">The requested challenge detail could not be loaded.</p>
                <button onClick={() => setView('main')} className="mt-8 text-white bg-teal-600 px-5 py-2 rounded-lg font-semibold hover:bg-teal-700 transition">
                    &larr; Back to Main Overview
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-100 p-4 sm:p-8">
            <div className="max-w-5xl mx-auto bg-white p-6 sm:p-10 rounded-xl shadow-2xl">
                
                <div className="flex justify-between items-center mb-8 border-b pb-4">
                    <h1 className="text-3xl font-extrabold text-slate-900 flex items-center">
                        <span className="text-4xl mr-3 text-teal-600">{challenge.icon}</span> 
                        {challenge.title}
                    </h1>
                    <button onClick={() => setView('main')} className="text-slate-600 hover:text-slate-900 font-medium px-3 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition">
                        &larr; Back to Main Overview
                    </button>
                </div>

                {/* Banner Image */}
                <div className="relative w-full mb-8 rounded-xl overflow-hidden shadow-md" style={{ maxHeight: '400px' }}>
                    <img 
                        src={challenge.image} 
                        alt={`${challenge.title} illustration`} 
                        className="w-full h-full object-cover" 
                        onError={(e) => { e.target.onerror = null; e.target.src="https://placehold.co/1200x400/CCCCCC/333333?text=Image+Load+Failed"; }}
                    />
                </div>

                {/* Summary */}
                <div className="bg-teal-50 border-l-4 border-teal-500 p-6 mb-10 rounded-lg">
                    <p className="text-xl font-semibold text-teal-800">{challenge.summary}</p>
                </div>

                {/* Detailed Content */}
                <div className="space-y-8">
                    {challenge.detailedContent.map((item, index) => (
                        <div key={index}>
                            {item.type === 'heading' && (
                                <h3 className="text-2xl font-bold text-slate-800 border-b pb-2 mb-4 mt-6">
                                    {item.text}
                                </h3>
                            )}
                            {item.type === 'paragraph' && (
                                <p className="text-lg text-slate-600 leading-relaxed">
                                    {item.text}
                                </p>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-12 text-center">
                    <button onClick={() => setView('booking')} className="text-white bg-green-600 hover:bg-green-700 px-8 py-3 rounded-lg text-lg font-bold transition shadow-lg">
                        Book a Virtual Consultation Now!
                    </button>
                </div>

            </div>
        </div>
    );
};


// --- Main Application Content Components (Shared) ---

const NavBar = ({ handleLogout, setView, currentUser }) => {
    const isDoctor = currentUser?.role === 'doctor';
    return (
        <nav className="bg-white/80 backdrop-blur-lg sticky top-0 z-50 shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center space-x-4">
                        <span className="text-2xl font-bold text-teal-600">⚕️ VirtualCare Connect</span>
                        <span className="hidden md:block text-sm font-semibold text-slate-700">
                            Welcome, {currentUser?.fullName || 'User'} ({currentUser?.role})
                        </span>
                    </div>
                    
                    <div className="hidden md:flex items-center space-x-4"> 
                        <a href="#overview" className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium">Overview</a>
                        <a href="#features" className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium">Features</a>
                        <a href="#process" className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium">Process</a>
                        <a href="#ai-tools" className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium">AI Tools</a>
                        <a href="#dashboard" className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium">Dashboard</a>
                        
                        {!isDoctor && (
                            <>
                                <button onClick={() => setView('history')} className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition">Bookings History</button>
                                <button onClick={() => setView('booking')} className="text-white bg-green-600 hover:bg-green-700 px-3 py-2 rounded-md text-sm font-medium transition shadow-md">Book Now</button>
                            </>
                        )}

                        {isDoctor && (
                            <>
                                <button onClick={() => setView('patientBookings')} className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition">Patient Bookings</button>
                                <button onClick={() => setView('appointmentHistory')} className="text-slate-600 hover:bg-teal-50 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition">Appointments History</button>
                            </>
                        )}

                        <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-red-600 transition">Logout</button>
                    </div>

                    <div className="md:hidden flex items-center space-x-3">
                        {isDoctor ? (
                            <>
                                <button onClick={() => setView('patientBookings')} className="text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-2 rounded-md text-sm font-medium transition">Bookings</button>
                                <button onClick={() => setView('appointmentHistory')} className="text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-2 rounded-md text-sm font-medium transition">History</button>
                            </>
                        ) : (
                            <>
                                <button onClick={() => setView('history')} className="text-teal-600 bg-teal-50 hover:bg-teal-100 px-3 py-2 rounded-md text-sm font-medium transition">Bookings</button>
                                <button onClick={() => setView('booking')} className="text-white bg-green-600 hover:bg-green-700 px-3 py-2 rounded-md text-sm font-medium transition shadow-md">Book Now</button>
                            </>
                        )}
                        <button onClick={handleLogout} className="bg-red-500 text-white px-3 py-2 rounded-md text-sm font-medium hover:bg-red-600 transition">Log Out</button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

const SectionHero = () => (
    <section id="hero" className="bg-white">
        <div className="max-w-7xl mx-auto py-16 px-4 sm:py-24 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center">
            <div className="text-center md:text-left md:w-1/2">
                <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl md:text-6xl">
                    <span className="block">Revolutionizing Virtual Healthcare</span>
                </h1>
                <p className="mt-6 max-w-lg mx-auto md:mx-0 text-xl text-slate-500">
                    VirtualCare Connect is a patient-centric platform making medical consultations simple, accessible, and secure for everyone.
                </p>
                <div className="mt-8 flex justify-center md:justify-start">
                    <div className="inline-flex rounded-md shadow">
                        <a href="#overview" className="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700">
                            Explore the Platform
                        </a>
                    </div>
                </div>
            </div>
            <div className="md:w-1/2 mt-10 md:mt-0 flex justify-center">
                 <img 
                    src="https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=800&q=80" 
                    alt="Virtual Care Concept" 
                    className="rounded-xl shadow-2xl w-full max-w-md object-cover"
                 />
            </div>
        </div>
    </section>
);

// --- UPDATED SECTION OVERVIEW TO BE CLICKABLE ---
const SectionOverview = ({ setView }) => {
    const { challenges } = useData();

    return (
        <section id="overview" className="py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-teal-600 tracking-wide uppercase">The Problem</h2>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">Understanding Patient Challenges</p>
                    <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-500">
                        The traditional healthcare journey is filled with obstacles. Click on any challenge below to learn more about the problem and how VirtualCare Connect solves it.
                    </p>
                </div>
                <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    {challenges.map((challenge) => (
                        <div 
                            key={challenge.id}
                            onClick={() => setView('challengeDetail', challenge.id)}
                            className="bg-white p-6 rounded-lg shadow-md hover:shadow-xl hover:shadow-teal-500/20 transition-all duration-300 cursor-pointer border-2 border-transparent hover:border-teal-500"
                        >
                            <div className="flex items-center justify-center h-12 w-12 rounded-md bg-teal-500 text-white mx-auto">
                                <span className="text-2xl">{challenge.icon}</span>
                            </div>
                            <h3 className="mt-5 text-lg font-medium text-slate-900 text-center">{challenge.title.replace(/The Burden of |Overcoming |Simplifying |Bridging /, '')}</h3>
                            <p className="mt-2 text-base text-slate-500 text-center">
                                {challenge.summary.split('.')[0]}.
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};


const FeatureCard = ({ feature }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div 
            className={`feature-card bg-slate-50 rounded-lg shadow-sm cursor-pointer overflow-hidden transition-all duration-500 ${isOpen ? 'shadow-xl' : ''}`}
            onClick={() => setIsOpen(!isOpen)}
        >
            <div className="p-6 flex items-center justify-between">
                <div className="flex items-center">
                    <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-lg bg-teal-500 text-white">
                        <span className="text-2xl">{feature.icon}</span>
                    </div>
                    <div className="ml-4">
                        <p className="text-lg font-medium text-slate-900">{feature.title}</p>
                    </div>
                </div>
                <span className={`text-2xl text-slate-400 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : 'rotate-0'}`}>
                    &#9662;
                </span>
            </div>
            <div className={`transition-all duration-500 ease-in-out ${isOpen ? 'max-h-40 px-6 pb-6 pt-0' : 'max-h-0'}`}>
                <p className="text-slate-500">{feature.description}</p>
            </div>
        </div>
    );
};

const SectionFeatures = () => {
    const { featuresData } = useData();
    return (
        <section id="features" className="bg-white py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-teal-600 tracking-wide uppercase">The Solution</h2>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">Why Choose VirtualCare Connect?</p>
                    <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-500">
                        VirtualCare Connect is an efficient, private, and secure platform that puts patients in control of their health. Click on each feature below to learn more.
                    </p>
                </div>
                <div className="mt-12 space-y-4">
                    {featuresData.map((feature, index) => (
                        <FeatureCard key={index} feature={feature} />
                    ))}
                </div>
            </div>
        </section>
    );
};

const ProcessStep = ({ step, index, isOdd }) => (
    <div className={`relative md:flex ${isOdd ? 'md:justify-start' : 'md:justify-end'}`}>
        <div className={`md:w-1/2 ${isOdd ? 'md:pr-8' : 'md:pl-8'}`}>
            <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="flex items-center">
                    <div className="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-teal-500 text-white font-bold text-xl">
                        {index + 1}
                    </div>
                    <div className="ml-4">
                        <h3 className="text-xl font-bold text-slate-900">{step.title}</h3>
                    </div>
                </div>
                <p className="mt-4 text-slate-500">{step.description}</p>
            </div>
        </div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 hidden md:block">
            <div className="flex items-center justify-center h-12 w-12 rounded-full bg-white shadow-lg text-2xl">{step.icon}</div>
        </div>
    </div>
);

const SectionProcess = () => {
    const { processStepsData } = useData();
    return (
        <section id="process" className="py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-teal-600 tracking-wide uppercase">Our Process</h2>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">How It Works</p>
                    <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-500">
                        We've simplified the path to quality healthcare into four easy steps, making the entire process intuitive from start to finish.
                    </p>
                </div>
                <div className="mt-12">
                    <div className="relative">
                        <div className="absolute w-px h-full bg-teal-200 left-1/2 transform -translate-x-1/2 hidden md:block"></div>
                        <div className="space-y-12 md:space-y-0 md:grid md:grid-cols-1 md:gap-y-12">
                            {processStepsData.map((step, index) => (
                                <ProcessStep key={index} step={step} index={index} isOdd={(index + 1) % 2 !== 0} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

const SectionAIDash = () => {
    const [symptomInput, setSymptomInput] = useState('');
    const [symptomOutput, setSymptomOutput] = useState('');
    const [symptomLoading, setSymptomLoading] = useState(false);

    const [consultationInput, setConsultationInput] = useState('');
    const [summaryOutput, setSummaryOutput] = useState('');
    const [prescriptionText, setPrescriptionText] = useState('');
    const [summaryLoading, setSummaryLoading] = useState(false);
    
    const [chatInput, setChatInput] = useState('');
    const [chatHistory, setChatHistory] = useState([]);
    const [chatLoading, setChatLoading] = useState(false);
    const chatBoxRef = useRef(null);

    useEffect(() => {
        if (chatBoxRef.current) {
            chatBoxRef.current.scrollTop = chatBoxRef.current.scrollHeight;
        }
    }, [chatHistory]);

    const handleCheckSymptoms = async () => {
        if (!symptomInput) return;
        setSymptomLoading(true);
        setSymptomOutput('');

        const prompt = `Act as a medical guide. Based on these symptoms: "${symptomInput}", provide a concise, single-paragraph overview of potential common conditions and a one-sentence recommendation for next steps. Do not provide a diagnosis.`;
        const response = await callGeminiApi(prompt);
        setSymptomOutput(response);
        setSymptomLoading(false);
    };

    const handleSummarize = async () => {
        if (!consultationInput) return;
        setSummaryLoading(true);
        setSummaryOutput('');
        setPrescriptionText('');
        
        const summaryPrompt = `Based on the following consultation notes, provide a concise summary of the patient's condition, diagnosis, and treatment plan. Do not include the prescription details in the summary. Consultation notes: "${consultationInput}"`;
        const prescriptionPrompt = `Extract the full prescription details from the following consultation notes and provide only the name of the medication, dosage, and frequency. Consultation notes: "${consultationInput}"`;
        
        const [summaryResponse, prescriptionResponse] = await Promise.all([
            callGeminiApi(summaryPrompt),
            callGeminiApi(prescriptionPrompt)
        ]);
        
        setSummaryOutput(summaryResponse);
        setPrescriptionText(prescriptionResponse);
        setSummaryLoading(false);
    };

    const handleTts = async () => {
        if (!prescriptionText) return;
        const audioUrl = await callTtsApi(prescriptionText);
        if (audioUrl) {
            const audio = new Audio(audioUrl);
            audio.play();
        } else {
            console.error('TTS audio generation failed.'); 
        }
    };

    const handleChatSend = async () => {
        const message = chatInput;
        if (!message) return;

        setChatInput('');
        setChatHistory(prev => [...prev, { role: 'user', text: message }]);
        setChatLoading(true);
        
        const chatPrompt = `You are a helpful AI health coach. Answer the following general health question concisely and positively. Do not give a medical diagnosis or treatment plan. Question: "${message}"`;
        const aiResponse = await callGeminiApi(chatPrompt);

        setChatLoading(false);
        setChatHistory(prev => [...prev, { role: 'ai', text: aiResponse }]);
    };
    
    return (
        <section id="ai-tools" className="bg-white py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-teal-600 tracking-wide uppercase">AI Integration</h2>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">Intelligent Tools for a Better Experience</p>
                    <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-500">
                        Experience the power of AI in healthcare with our **AI-powered** tools. These features are designed to provide a more personalized, informed, and streamlined experience.
                    </p>
                    {!apiKey && (
                        <div className="mt-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg">
                            **API Key Missing:** AI tools are disabled. Please insert a valid Gemini API key into the `apiKey` variable in this file to enable them.
                        </div>
                    )}
                </div>

                <div className="mt-12 grid gap-8 lg:grid-cols-2">
                    <div className="bg-slate-50 p-8 rounded-lg shadow-md">
                        <h3 className="text-2xl font-bold text-slate-900">✨ AI Symptom Checker</h3>
                        <p className="mt-4 text-slate-600">Enter your symptoms, and our AI will provide potential conditions and advice for next steps. **Disclaimer: This is for informational purposes only and is not a substitute for professional medical advice.**</p>
                        <textarea 
                            rows="4" 
                            className="mt-4 w-full p-3 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500" 
                            placeholder="e.g., I have a persistent cough and a sore throat..."
                            value={symptomInput}
                            onChange={(e) => setSymptomInput(e.target.value)}
                        ></textarea>
                        <div className="flex items-center mt-4">
                            <button 
                                onClick={handleCheckSymptoms} 
                                className="bg-teal-600 text-white px-5 py-3 rounded-md font-medium hover:bg-teal-700 transition disabled:opacity-50"
                                disabled={symptomLoading || !apiKey}
                            >
                                Check Symptoms
                            </button>
                            {symptomLoading && <span className="ml-4 text-slate-500">Generating...</span>}
                        </div>
                        {symptomOutput && (
                            <div className="mt-6 p-4 bg-white border border-slate-200 rounded-md">
                                <p>{symptomOutput}</p>
                            </div>
                        )}
                    </div>

                    <div className="bg-slate-50 p-8 rounded-lg shadow-md">
                        <h3 className="text-2xl font-bold text-slate-900">✨ Conversational Health Coach</h3>
                        <p className="mt-4 text-slate-600">Send a concise message to AI and receive relevant information. Remember, this tool is for informational purposes and should not be used for diagnosis or treatment.</p>
                        <div ref={chatBoxRef} className="mt-4 h-64 overflow-y-auto p-4 border border-slate-300 rounded-md flex flex-col space-y-3">
                            {chatHistory.length === 0 && <p className="text-center text-slate-400">Start a conversation with your AI Health Coach...</p>}
                            {chatHistory.map((msg, index) => (
                                <div key={index} className={`p-3 rounded-lg max-w-[80%] ${msg.role === 'user' ? 'bg-teal-100 text-slate-900 self-end ml-auto' : 'bg-slate-200 text-slate-800 self-start mr-auto'}`}>
                                    {msg.text}
                                </div>
                            ))}
                        </div>
                        <input 
                            type="text" 
                            className="mt-4 w-full p-3 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500" 
                            placeholder="Ask a question..."
                            value={chatInput}
                            onChange={(e) => setChatInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleChatSend()}
                            disabled={!apiKey}
                        />
                        <div className="flex items-center mt-4">
                            <button 
                                onClick={handleChatSend} 
                                className="bg-teal-600 text-white px-5 py-3 rounded-md font-medium hover:bg-teal-700 transition disabled:opacity-50"
                                disabled={chatLoading || !apiKey}
                            >
                                Send
                            </button>
                            {chatLoading && <span className="ml-4 text-slate-500">Thinking...</span>}
                        </div>
                    </div>

                    <div className="bg-slate-50 p-8 rounded-lg shadow-md lg:col-span-2">
                        <h3 className="text-2xl font-bold text-slate-900">✨ AI-Generated Summary & TTS</h3>
                        <p className="mt-4 text-slate-600">Simulate a consultation to generate a summary and a digital prescription. Use the TTS feature to hear the prescription details aloud.</p>
                        <textarea 
                            rows="4" 
                            className="mt-4 w-full p-3 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-teal-500" 
                            placeholder="Simulate a consultation. e.g., 'Patient complained of a high fever and body aches. Diagnosed with the flu. Prescribed Ibuprofen 200mg, one tablet every 4-6 hours.'"
                            value={consultationInput}
                            onChange={(e) => setConsultationInput(e.target.value)}
                            disabled={!apiKey}
                        ></textarea>
                        <div className="flex items-center mt-4 space-x-4">
                            <button 
                                onClick={handleSummarize} 
                                className="bg-teal-600 text-white px-5 py-3 rounded-md font-medium hover:bg-teal-700 transition disabled:opacity-50"
                                disabled={summaryLoading || !apiKey}
                            >
                                Generate Summary
                            </button>
                            {summaryLoading && <span className="text-slate-500">Generating...</span>}
                        </div>

                        {summaryOutput && (
                            <>
                                <div className="mt-6 p-4 bg-white border border-slate-200 rounded-md">
                                    <p>{summaryOutput}</p>
                                </div>
                                <div className="mt-6">
                                    <h4 className="text-lg font-bold text-slate-900">Prescription:</h4>
                                    <p className="mt-2 text-slate-600">{prescriptionText}</p>
                                    <button onClick={handleTts} className="bg-teal-600 text-white px-5 py-3 rounded-md font-medium hover:bg-teal-700 transition mt-4" disabled={!apiKey}>
                                        🔊 Hear Prescription
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};


const SectionDashboard = () => {
    const { dashboardData, waitTimeLabels, chartColors } = useData();
    const chartRef = useRef(null);
    const [activePeriod, setActivePeriod] = useState('q3');
    const waitTimeChartRef = useRef(null);

    const createWaitTimeChart = useCallback((period) => {
        const data = dashboardData[period];
        
        if (!chartRef.current || !Chart) return;
        const ctx = chartRef.current.getContext('2d');

        if (waitTimeChartRef.current) {
            waitTimeChartRef.current.destroy();
        }
        
        waitTimeChartRef.current = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: waitTimeLabels,
                datasets: [{
                    label: 'Average Wait Time (Minutes)',
                    data: data.waitTime,
                    backgroundColor: chartColors.waitTime,
                    borderRadius: 8,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.label}: ${context.raw} minutes`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: { display: true, text: 'Minutes' },
                        grid: { color: 'rgba(0,0,0,0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    }, [dashboardData, waitTimeLabels, chartColors]);

    useEffect(() => {
        // Ensure chart defaults are set only once
        if (window.Chart) {
            window.Chart.defaults.font.family = "'Inter', sans-serif";
            window.Chart.defaults.plugins.tooltip.backgroundColor = 'rgba(15, 23, 42, 0.8)';
            window.Chart.defaults.plugins.tooltip.titleFont = { size: 14, weight: 'bold' };
            window.Chart.defaults.plugins.tooltip.bodyFont = { size: 12 };
        }


        if (chartRef.current && Chart) {
            createWaitTimeChart(activePeriod);
        }

        return () => {
            if (waitTimeChartRef.current) {
                waitTimeChartRef.current.destroy();
            }
        };
    }, [createWaitTimeChart, activePeriod]);

    const handleFilterChange = (period) => {
        setActivePeriod(period);
    };

    return (
        <section id="dashboard" className="bg-white py-20">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-base font-semibold text-teal-600 tracking-wide uppercase">Platform Impact</h2>
                    <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">Wait Time Efficiency</p>
                    <p className="mt-4 max-w-3xl mx-auto text-xl text-slate-500">
                        VirtualCare Connect dramatically reduces the average patient wait time for a consultation compared to traditional in-person clinics.
                    </p>
                </div>
                
                <div className="mt-8 text-center">
                    <div id="filters" className="inline-flex rounded-md shadow-sm" role="group">
                        {Object.keys(dashboardData).map(key => (
                            <button
                                key={key}
                                onClick={() => handleFilterChange(key)}
                                className={`
                                    px-4 py-2 text-sm font-medium border border-slate-200 transition 
                                    ${key === activePeriod ? 'bg-teal-100 text-teal-800 ring-2 ring-teal-500' : 'bg-white text-slate-900 hover:bg-slate-100'}
                                    ${key === 'q1' ? 'rounded-l-lg' : ''}
                                    ${key === 'q4' ? 'rounded-r-lg' : ''}
                                `}
                            >
                                {key.toUpperCase()}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="mt-12 max-w-2xl mx-auto bg-slate-50 p-6 rounded-xl shadow-lg">
                    <h3 className="text-lg font-medium text-slate-900 text-center mb-4">Average Wait Time (Minutes) Comparison</h3>
                    <div className="chart-container h-80 max-h-96">
                        <canvas ref={chartRef}></canvas>
                    </div>
                </div>
            </div>
        </section>
    );
};

const SectionTechStack = () => (
    <section id="tech-stack" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-base font-semibold text-teal-600 tracking-wide uppercase">Technology</h2>
            <p className="mt-2 text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl">Our Technology Stack</p>
            <p className="mt-4 max-w-2xl mx-auto text-xl text-slate-500">
                Built with a modern, scalable, and secure technology stack to ensure a reliable and seamless user experience.
            </p>
            <div className="mt-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-8 items-center">
                <div className="p-4 bg-white rounded-xl shadow-md"><p className="text-lg font-medium">Vite + React</p></div>
                <div className="p-4 bg-white rounded-xl shadow-md"><p className="text-lg font-medium">Node.js + Express</p></div>
                <div className="p-4 bg-white rounded-xl shadow-md"><p className="text-lg font-medium">Firestore</p></div>
                <div className="p-4 bg-white rounded-xl shadow-md"><p className="text-lg font-medium">REST API</p></div>
                <div className="p-4 bg-white rounded-xl shadow-md"><p className="text-lg font-medium">Google Cloud</p></div>
            </div>
        </div>
    </section>
);

const Footer = () => (
    <footer className="bg-slate-800 text-white">
        <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold">We'd love your thoughts!</h2>
            <p className="mt-4 text-slate-300">How do you think VirtualCare Connect can further improve virtual healthcare?</p>
            <div className="mt-6">
                <p className="text-slate-400">#VirtualCareConnect #HealthTech #Telemedicine #VirtualCare #DigitalHealth #Innovation</p>
            </div>
        </div>
    </footer>
);

const MainAppContent = ({ handleLogout, setView, currentUser }) => (
    <div className="bg-slate-50 text-slate-800">
        <style>{`
            .chart-container {
                position: relative;
                width: 100%;
                max-width: 800px;
                margin-left: auto;
                margin-right: auto;
                height: 300px;
                max-height: 400px;
            }
            @media (min-width: 768px) {
                .chart-container {
                    height: 350px;
                    max-height: 450px;
                }
            }
        `}</style>
        <NavBar handleLogout={handleLogout} setView={setView} currentUser={currentUser} />
        <main>
            <SectionHero />
            <SectionOverview setView={setView} /> {/* Pass setView here */}
            <SectionFeatures />
            <SectionProcess />
            <SectionAIDash />
            <SectionDashboard />
            <SectionTechStack />
        </main>
        <Footer />
    </div>
);


// --- Main App Component (Authentication Router) ---

const App = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [currentView, setCurrentView] = useState('register'); 
    const [currentUser, setCurrentUser] = useState(null);
    const [viewData, setViewData] = useState(null); // New state for passing challenge ID

    useEffect(() => {
        const session = localStorage.getItem('currentUser');
        if (session) {
            const user = JSON.parse(session);
            setCurrentUser({ ...user, role: user.role || 'patient' });
            setIsAuthenticated(true);
            
            // Redirect based on stored role if session exists
            setCurrentView('main');
        } 
        else if (localStorage.getItem('registeredUsers')) {
            setCurrentView('login');
        } 
        else {
            setCurrentView('register');
        }
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('currentUser');
        setCurrentUser(null);
        setIsAuthenticated(false);
        setCurrentView('login');
    };
    
    // Custom setView function to handle navigation and data passing
    const setView = (newView, data = null) => {
        setViewData(data);
        setCurrentView(newView);
    };

    const renderContent = () => {
        if (!currentUser && !localStorage.getItem('registeredUsers') && currentView !== 'register' && currentView !== 'login') {
             return <div className="flex justify-center items-center min-h-screen bg-slate-50 text-teal-600 text-xl font-bold">Initializing Application...</div>;
        }

        if (isAuthenticated) {
            if (currentView === 'main') {
                return <MainAppContent handleLogout={handleLogout} setView={setView} currentUser={currentUser} />;
            }
            
            if (currentView === 'challengeDetail') {
                return <ChallengeDetailPage setView={setView} challengeId={viewData} />;
            }

            if (currentUser.role === 'patient') {
                if (currentView === 'booking') {
                    return <ConsultationBookingPage setView={setView} />;
                }
                if (currentView === 'history') {
                    return <BookingsHistoryPage setView={setView} />;
                }
            } 
            else if (currentUser.role === 'doctor') {
                if (currentView === 'patientBookings') {
                    return <PatientBookingsPage setView={setView} />;
                }
                if (currentView === 'appointmentHistory') {
                    return <AppointmentsHistoryPage setView={setView} />;
                }
            }
            // Fallback removed: Doctor will see MainAppContent if view is not specific to role
            return <MainAppContent handleLogout={handleLogout} setView={setView} currentUser={currentUser} />;
        }

        switch (currentView) {
            case 'register':
                return <RegistrationForm setView={setView} />;
            case 'login':
                return <LoginForm setIsAuthenticated={setIsAuthenticated} setCurrentUser={setCurrentUser} setView={setView} />;
            default:
                return localStorage.getItem('registeredUsers') 
                    ? <LoginForm setIsAuthenticated={setIsAuthenticated} setCurrentUser={setCurrentUser} setView={setView} /> 
                    : <RegistrationForm setView={setView} />;
        }
    };

    return (
        <DataProvider>
            <div className="min-h-screen">
                {renderContent()}
            </div>
        </DataProvider>
    );
};

export default App;