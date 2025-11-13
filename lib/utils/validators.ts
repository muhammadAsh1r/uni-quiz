export const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

export const validatePassword = (password) => {
  return password.length >= 6;
};

export const validateQuizForm = (quizData, questions) => {
  const errors = [];

  if (!quizData.title || quizData.title.trim() === '') {
    errors.push('Quiz title is required');
  }

  if (!quizData.batch_id) {
    errors.push('Batch selection is required');
  }

  if (!quizData.duration || quizData.duration < 1) {
    errors.push('Valid duration is required');
  }

  if (questions.length === 0) {
    errors.push('At least one question is required');
  }

  questions.forEach((q, index) => {
    if (!q.question_text || q.question_text.trim() === '') {
      errors.push(`Question ${index + 1}: Question text is required`);
    }
    if (!q.option_a || !q.option_b || !q.option_c || !q.option_d) {
      errors.push(`Question ${index + 1}: All options are required`);
    }
  });

  return errors;
};