document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('outreachForm');
  const generateBtn = document.getElementById('generateBtn');
  
  // Output states
  const emptyState = document.getElementById('outputEmpty');
  const loadingState = document.getElementById('outputLoading');
  const resultState = document.getElementById('outputResult');
  const errorState = document.getElementById('outputError');
  const errorMessage = document.getElementById('errorMessage');
  
  // Result fields
  const subjectField = document.getElementById('emailSubject');
  const bodyField = document.getElementById('emailBody');
  const mailtoLink = document.getElementById('mailtoLink');
  
  // Action buttons
  const copyAllBtn = document.getElementById('copyAllBtn');
  const copySubjectBtn = document.getElementById('copySubjectBtn');
  const retryBtn = document.getElementById('retryBtn');

  // Form submit handler
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Gather form values
    const payload = {
      freelancerName: document.getElementById('freelancerName').value.trim(),
      freelancerRole: document.getElementById('freelancerRole').value.trim(),
      freelancerSkills: document.getElementById('freelancerSkills').value.trim(),
      freelancerPortfolio: document.getElementById('freelancerPortfolio').value.trim(),
      prospectCompany: document.getElementById('prospectCompany').value.trim(),
      prospectNiche: document.getElementById('prospectNiche').value.trim(),
      prospectName: document.getElementById('prospectName').value.trim(),
      prospectRole: document.getElementById('prospectRole').value.trim(),
      prospectObservation: document.getElementById('prospectObservation').value.trim(),
      emailTone: document.getElementById('emailTone').value,
      emailLength: document.getElementById('emailLength').value,
      hookStyle: document.getElementById('hookStyle').value
    };

    // Transition UI to loading state
    showState('loading');

    try {
      const response = await fetch('/api/generate-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate email.');
      }

      // Display results
      subjectField.textContent = data.subject;
      bodyField.textContent = data.body;
      
      // Update Mailto Link
      const mailtoUrl = `mailto:?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(data.body)}`;
      mailtoLink.href = mailtoUrl;

      showState('result');

    } catch (err) {
      console.error(err);
      errorMessage.textContent = err.message;
      showState('error');
    }
  });

  // Action: Copy All (Subject + Body)
  copyAllBtn.addEventListener('click', () => {
    const textToCopy = `Subject: ${subjectField.textContent}\n\n${bodyField.textContent}`;
    copyToClipboard(textToCopy, copyAllBtn, 'Copy Template');
  });

  // Action: Copy Subject Only
  copySubjectBtn.addEventListener('click', () => {
    copyToClipboard(subjectField.textContent, copySubjectBtn, '', true);
  });

  // Action: Retry Button
  retryBtn.addEventListener('click', () => {
    form.dispatchEvent(new Event('submit'));
  });

  // Helper: Switch between right panel states
  function showState(state) {
    emptyState.classList.add('hidden');
    loadingState.classList.add('hidden');
    resultState.classList.add('hidden');
    errorState.classList.add('hidden');

    if (state === 'empty') {
      emptyState.classList.remove('hidden');
    } else if (state === 'loading') {
      loadingState.classList.remove('hidden');
    } else if (state === 'result') {
      resultState.classList.remove('hidden');
    } else if (state === 'error') {
      errorState.classList.remove('hidden');
    }
  }

  // Helper: Clipboard Copy Utility with visual feedback
  function copyToClipboard(text, buttonElement, originalText, isIconOnly = false) {
    navigator.clipboard.writeText(text).then(() => {
      // Visual feedback
      if (isIconOnly) {
        const originalIcon = buttonElement.innerHTML;
        buttonElement.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        `;
        setTimeout(() => {
          buttonElement.innerHTML = originalIcon;
        }, 2000);
      } else {
        const originalIcon = buttonElement.querySelector('svg').outerHTML;
        buttonElement.innerHTML = `
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="btn-icon">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
          Copied!
        `;
        buttonElement.style.borderColor = '#10b981';
        buttonElement.style.color = '#10b981';
        
        setTimeout(() => {
          buttonElement.innerHTML = `${originalIcon} ${originalText}`;
          buttonElement.style.borderColor = '';
          buttonElement.style.color = '';
        }, 2000);
      }
    }).catch(err => {
      alert('Could not copy text: ', err);
    });
  }
});
