// Modal functions
function openModal(type) {
    if (type === 'resume') {
        const modal = document.getElementById('attachmentModal');
        const container = document.getElementById('pdfContainer');
        const title = document.getElementById('modalTitle');
        container.innerHTML = '<img src="/assets/images/resume.jpg" alt="Resume">';
        title.textContent = 'Resume';
        modal.style.display = 'block';
    } else if (type === 'youtube') {
        showToast("YouTube channel coming soon!");
    } else if (type === 'contact') {
        const modal = document.getElementById('contactModal');
        document.getElementById('name').value = '';
        document.getElementById('email').value = '';
        document.getElementById('message').value = '';
        modal.style.display = 'block';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.style.display = 'none';
    if (modalId === 'attachmentModal') {
        document.getElementById('pdfContainer').innerHTML = '';
    } else if (modalId === 'contactModal') {
        document.getElementById('name').value = '';
        document.getElementById('email').value = '';
        document.getElementById('message').value = '';
    }
}

// Close modal when clicking outside
window.onclick = function(event) {
    const attachmentModal = document.getElementById('attachmentModal');
    const contactModal = document.getElementById('contactModal');
    if (event.target === attachmentModal) {
        closeModal('attachmentModal');
    }
    if (event.target === contactModal) {
        closeModal('contactModal');
    }
}

// Rate limiting check
function checkLastSubmission() {
    const lastSubmissionTime = localStorage.getItem("lastSubmissionTime");
    if (!lastSubmissionTime) return true;
    
    const elapsedTime = Date.now() - parseInt(lastSubmissionTime);
    const sixHours = 6 * 60 * 60 * 1000;
    
    return elapsedTime >= sixHours ? true : sixHours - elapsedTime;
}

// Toast notification
function showToast(message) {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
}

// Contact form submission
async function handleFormSubmission(e) {
    e.preventDefault();
    
    const nameField = document.getElementById('name');
    const emailField = document.getElementById('email');
    const messageField = document.getElementById('message');
    const submitButton = document.getElementById('submitButton');
    
    if (!nameField.value.trim() || !emailField.value.trim() || !messageField.value.trim()) {
        showToast("Please fill in all fields.");
        return;
    }
    
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailField.value)) {
        showToast("Please enter a valid email address.");
        return;
    }
    
    const checkResult = checkLastSubmission();
    if (checkResult !== true) {
        const minutes = Math.ceil(checkResult / 60000);
        showToast(`Slow down! You can send another message in ${minutes} minutes.`);
        return;
    }
    
    submitButton.disabled = true;
    submitButton.textContent = 'Sending...';
    
    try {
        const recaptchaToken = await grecaptcha.execute('YOUR_RECAPTCHA_SITE_KEY', {action: 'submit'});
        
        const response = await fetch('https://YOUR_API_GATEWAY_URL/submit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Origin': 'https://yourdomain.com',
            },
            body: JSON.stringify({
                name: nameField.value,
                email: emailField.value,
                message: messageField.value,
                recaptchaToken: recaptchaToken
            }),
        });

        const result = await response.json();

        if (response.ok) {
            showToast("Message sent successfully!");
            localStorage.setItem("lastSubmissionTime", Date.now());
            nameField.value = '';
            emailField.value = '';
            messageField.value = '';
            setTimeout(() => closeModal('contactModal'), 3000);
        } else {
            showToast("Failed to send message. Please try again.");
        }
    } catch (error) {
        showToast("An error occurred while sending the message.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = 'Send Message';
    }
}

// Initialize event listener
document.getElementById("submitButton").addEventListener("click", handleFormSubmission);
