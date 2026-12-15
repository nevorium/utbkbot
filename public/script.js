document.addEventListener('DOMContentLoaded', () => {
    const jsonInput = document.getElementById('jsonInput');
    const moduleCode = document.getElementById('moduleCode');
    const subTopic = document.getElementById('subTopic');
    const charCount = document.getElementById('charCount');
    const formatBtn = document.getElementById('formatBtn');
    const submitBtn = document.getElementById('submitBtn');
    const btnText = submitBtn.querySelector('.btn-text');
    const spinner = submitBtn.querySelector('.spinner');

    // Update char count
    jsonInput.addEventListener('input', () => {
        const length = jsonInput.value.length;
        charCount.textContent = `${length.toLocaleString()} karakter`;
        
        if (length > 0) {
            try {
                // Check if valid JSON on the fly (optimistic coloring)
                JSON.parse(sanitizeJSONString(jsonInput.value));
                jsonInput.style.borderColor = 'var(--success)';
            } catch (e) {
                jsonInput.style.borderColor = ''; // reset to default focus
            }
        } else {
            jsonInput.style.borderColor = '';
        }
    });

    // Helper to strip markdown formatting if pasted directly from ChatGPT
    function sanitizeJSONString(str) {
        let clean = str.trim();
        if (clean.startsWith('```json')) clean = clean.substring(7);
        else if (clean.startsWith('```')) clean = clean.substring(3);
        
        if (clean.endsWith('```')) clean = clean.slice(0, -3);
        return clean.trim();
    }

    // Format Button
    formatBtn.addEventListener('click', () => {
        if (!jsonInput.value) return;
        try {
            const raw = sanitizeJSONString(jsonInput.value);
            const parsed = JSON.parse(raw);
            jsonInput.value = JSON.stringify(parsed, null, 2);
            showToast('JSON berhasil dirapikan', 'success');
            
            // Auto-fill module and subtopic from first question if available
            if (parsed.questions && parsed.questions[0] && !moduleCode.value) {
                const qMod = parsed.questions[0].module;
                const qTopic = parsed.questions[0].sub_topic;
                
                if (qMod) moduleCode.value = qMod;
                if (qTopic && !subTopic.value) subTopic.value = qTopic;
            }
        } catch (e) {
            showToast(`Format tidak valid: ${e.message}`, 'error');
        }
    });

    // Submit Action
    submitBtn.addEventListener('click', async () => {
        const rawJson = jsonInput.value;
        const modValue = moduleCode.value;
        
        if (!modValue) {
            return showToast('Pilih modul UTBK terlebih dahulu', 'error');
        }
        if (!rawJson) {
            return showToast('JSON payload tidak boleh kosong', 'error');
        }

        let parsedData;
        try {
            parsedData = JSON.parse(sanitizeJSONString(rawJson));
            if (!parsedData.questions || !Array.isArray(parsedData.questions)) {
                throw new Error('Objek utama harus memiliki properti "questions" berupa array.');
            }
        } catch (e) {
            return showToast(`Gagal parse JSON: ${e.message}`, 'error');
        }

        // Set Loading State
        submitBtn.disabled = true;
        btnText.textContent = 'Memproses...';
        spinner.classList.remove('hidden');

        try {
            const response = await fetch('/api/import', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    moduleCode: modValue,
                    subTopic: subTopic.value || '',
                    questions: parsedData.questions
                })
            });

            const data = await response.json();

            if (data.success) {
                showToast(data.message, 'success');
                jsonInput.value = ''; // clear input
                subTopic.value = ''; // clear subtopic
                jsonInput.dispatchEvent(new Event('input')); // reset counter
            } else {
                const errMsg = data.details ? `${data.error} - ${data.details[0]}` : data.error;
                showToast(errMsg, 'error');
            }
        } catch (err) {
            showToast(`Network Error: ${err.message}`, 'error');
        } finally {
            // Reset Loading State
            submitBtn.disabled = false;
            btnText.textContent = 'Import ke Database';
            spinner.classList.add('hidden');
        }
    });

    // Toast Notification System
    function showToast(message, type = 'success') {
        const container = document.getElementById('toastContainer');
        const icon = type === 'success' ? '✅' : '❌';
        
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
        
        container.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            toast.classList.add('toast-closing');
            toast.addEventListener('animationend', () => {
                toast.remove();
            });
        }, 4000);
    }
});
