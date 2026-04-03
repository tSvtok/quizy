import { ref } from 'vue';
import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import type { Question } from '@/types/quiz.types';
import questionsData from '@/assets/questions.json';

const mock = new MockAdapter(axios, { delayResponse: 300 });

mock.onGet(/\/questions/).reply((config) => {
  const level = config.params?.level;
  const allQuestions = questionsData.questions as Question[];
  
  if (level) {
    return [200, { questions: allQuestions.filter(q => q.level === parseInt(level)) }];
  }
  
  return [200, { questions: allQuestions }];
});

export function useQuiz() {
  const loading = ref<boolean>(false);
  const error = ref<string | null>(null);

  async function fetchQuestionsByLevel(level: 1 | 2 | 3): Promise<Question[]> {
    loading.value = true;
    error.value = null;

    try {
      const response = await axios.get<{ questions: Question[] }>('/questions', {
        params: { level }
      });
      return response.data.questions;
    } catch (e) {
      error.value = 'Failed to fetch questions. Please try again.';
      console.error('Quiz fetch error:', e);
      return [];
    } finally {
      loading.value = false;
    }
  }

  async function fetchAllQuestions(): Promise<Question[]> {
    loading.value = true;
    error.value = null;

    try {
      const response = await axios.get<{ questions: Question[] }>('/questions');
      return response.data.questions;
    } catch (e) {
      error.value = 'Failed to fetch questions. Please try again.';
      console.error('Quiz fetch error:', e);
      return [];
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    error,
    fetchQuestionsByLevel,
    fetchAllQuestions
  };
}
