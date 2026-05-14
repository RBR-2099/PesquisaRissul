document.addEventListener('DOMContentLoaded', () => {
    const state = {
        nps: null,
        npsComment: '',
        easeOfFinding: null,
        missingItem: '',
        checkoutExperience: null,
        checkoutComment: '',
        deliveryRating: null,
        itemsRating: null,
        deliveryComment: '',
        userName: '',
        userEmail: '',
        userPhone: '',
        isSubmitting: false
    };

    // Helper: Atualizar estado
    const updateState = (field, value) => {
        state[field] = value;
        checkStepVisibility();
        updateButtonStates();
    };

    // Helper: Scroll Suave
    const scrollToElement = (id) => {
        setTimeout(() => {
            const el = document.getElementById(id);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
        }, 100);
    };

    // Verificar visibilidade dos passos
    const checkStepVisibility = () => {
        if (state.nps !== null) {
            const q2 = document.getElementById('q2');
            q2.classList.add('visible');
            const npsComment = document.getElementById('nps-comment-section');
            if (state.nps <= 3) npsComment.classList.add('visible');
            else npsComment.classList.remove('visible');
        }

        if (state.easeOfFinding !== null) {
            const q3 = document.getElementById('q3');
            q3.classList.add('visible');
            const easeComment = document.getElementById('ease-comment-section');
            if (state.easeOfFinding <= 3) easeComment.classList.add('visible');
            else easeComment.classList.remove('visible');
        }

        if (state.checkoutExperience !== null) {
            const q4 = document.getElementById('q4');
            q4.classList.add('visible');
            const checkoutComment = document.getElementById('checkout-comment-section');
            if (state.checkoutExperience <= 3) checkoutComment.classList.add('visible');
            else checkoutComment.classList.remove('visible');
        }

        if (state.deliveryRating !== null && state.itemsRating !== null) {
            const contact = document.getElementById('contact-step');
            contact.classList.add('visible');
            const deliveryComment = document.getElementById('delivery-comment-section');
            if (state.deliveryRating <= 3 || state.itemsRating <= 3) deliveryComment.classList.add('visible');
            else deliveryComment.classList.remove('visible');
        }
    };

    const updateButtonStates = () => {
        const continueBtn = document.getElementById('btn-continue');
        continueBtn.disabled = (state.deliveryRating === null || state.itemsRating === null);
    };

    // Event Listeners para botões de nota
    document.querySelectorAll('.nps-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const field = e.target.parentElement.dataset.field;
            const value = parseInt(e.target.dataset.value);
            
            // UI Update
            e.target.parentElement.querySelectorAll('.nps-btn').forEach(b => b.classList.remove('active', 'active-secondary'));
            if (value === 5) e.target.classList.add('active-secondary');
            else e.target.classList.add('active');

            updateState(field, value);

            // Auto Scroll
            if (value > 3) {
                if (field === 'nps') scrollToElement('q2');
                if (field === 'easeOfFinding') scrollToElement('q3');
                if (field === 'checkoutExperience') scrollToElement('q4');
                if (field === 'itemsRating') scrollToElement('contact-step');
            }
        });
    });

    // Event Listeners para botões de "Próxima Pergunta" manually
    document.querySelectorAll('.btn-next-question').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.currentTarget.dataset.target;
            scrollToElement(targetId);
        });
    });

    // Botão Começar 
    document.getElementById('btn-start').addEventListener('click', () => {
        document.getElementById('intro-step').style.display = 'none';
        document.getElementById('q1').classList.add('visible');
    });

    // Submit do formulário
    const form = document.getElementById('survey-form');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (state.isSubmitting) return;

        state.isSubmitting = true;
        const submitBtn = form.querySelector('button[type="submit"]');
        submitBtn.disabled = true;
        submitBtn.textContent = 'ENVIANDO...';

        const data = {
            ...state,
            userName: document.getElementById('userName').value,
            userEmail: document.getElementById('userEmail').value,
            userPhone: document.getElementById('userPhone').value
        };

        try {
            const response = await fetch('/api/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (response.ok) {
                document.getElementById('survey-content').style.display = 'none';
                document.getElementById('success-step').classList.add('visible');
                window.scrollTo(0,0);
            } else {
                alert('Erro ao enviar avaliação. Tente novamente.');
            }
        } catch (error) {
            console.error(error);
            alert('Erro de conexão com o servidor.');
        } finally {
            state.isSubmitting = false;
            submitBtn.disabled = false;
            submitBtn.textContent = 'ENVIAR AVALIAÇÃO';
        }
    });

    // Textarea sync
    document.querySelectorAll('textarea, input').forEach(el => {
        el.addEventListener('input', (e) => {
            if (state.hasOwnProperty(e.target.id)) {
                state[e.target.id] = e.target.value;
            }
        });
    });
});
