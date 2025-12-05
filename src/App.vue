<script setup lang="ts">
import {ref} from "vue";
import type {StructuredAskResponse} from "./api";
import {askStructured} from "./api";

const question = ref<string>(
    "Які 5 продуктів мають найбільший обсяг продажів?",
);
const loading = ref(false);
const error = ref<string | null>(null);
const response = ref<StructuredAskResponse | null>(null);

async function onSubmit() {
  if (!question.value.trim()) {
    error.value = "Будь ласка, введи питання.";
    return;
  }

  loading.value = true;
  error.value = null;
  try {
    const data = await askStructured(question.value.trim());
    response.value = data;
  } catch (e: any) {
    console.error(e);
    error.value = e?.message ?? "Сталася помилка при виклику API.";
  } finally {
    loading.value = false;
  }
}
</script>

<template>
  <div class="app-root">
    <div class="app-main">
      <header class="app-header">
        <h1>Northwind – Talk to Your Data</h1>
        <p class="subtitle">
          Питай природною мовою – отримуй відповідь, SQL і таблицю з даними.
        </p>
      </header>

      <section class="card">
        <form @submit.prevent="onSubmit" class="form">
          <label for="question" class="label">Питання до даних</label>
          <textarea
              id="question"
              v-model="question"
              class="textarea"
              rows="3"
              placeholder="Наприклад: Які 5 продуктів мають найбільший обсяг продажів за весь час?"
          ></textarea>

          <div class="form-actions">
            <button class="btn" type="submit" :disabled="loading">
              <span v-if="loading">Обробка...</span>
              <span v-else>Запитати</span>
            </button>
          </div>

          <p v-if="error" class="error">
            {{ error }}
          </p>
        </form>
      </section>

      <section v-if="response" class="card response-card">
        <h2>Відповідь</h2>
        <p class="answer">
          {{ response.answer }}
        </p>

        <details class="sql-block">
          <summary>Показати SQL-запит</summary>
          <pre><code>{{ response.sql }}</code></pre>
        </details>

        <div class="table-wrapper" v-if="response.rows.length">
          <h3>Результати запиту</h3>
          <table>
            <thead>
            <tr>
              <th v-for="col in response.columns" :key="col">
                {{ col }}
              </th>
            </tr>
            </thead>
            <tbody>
            <tr v-for="(row, i) in response.rows" :key="i">
              <td v-for="(cell, j) in row" :key="j">
                {{ cell }}
              </td>
            </tr>
            </tbody>
          </table>
        </div>
        <p v-else class="no-data">Немає рядків у результаті.</p>
      </section>
    </div>
  </div>
</template>

<style scoped>
:root {
  color-scheme: light;
}

.app-root {
  min-height: 100vh;
  padding: 2rem;
  background: #111827;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}

.app-main {
  width: 100%;
  max-width: 1100px;
  background: #f3f4f6;
  padding: 2rem 2.5rem;
  border-radius: 1.5rem;
  box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
}

.app-header {
  margin-bottom: 1.75rem;
}

.app-header h1 {
  font-size: 2.1rem;
  margin-bottom: 0.3rem;
  color: #0f172a;
}

.subtitle {
  color: #6b7280;
  font-size: 0.95rem;
}

.card {
  background: #ffffff;
  border-radius: 1rem;
  padding: 1.5rem 1.75rem;
  border: 1px solid #e5e7eb;
}

.response-card {
  margin-top: 1.5rem;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.label {
  font-weight: 600;
  font-size: 0.95rem;
}

.textarea {
  width: 100%;
  resize: vertical;
  border-radius: 0.75rem;
  border: 1px solid #d1d5db;
  padding: 0.75rem 0.9rem;
  background: white;
  color: #111827;
  outline: none;
  font-family: inherit;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.textarea:focus {
  border-color: #2563eb;
  box-shadow: 0 0 0 2px rgba(37, 99, 235, 0.15);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
}

.btn {
  border-radius: 0.75rem;
  padding: 0.55rem 1.4rem;
  border: none;
  background: #2563eb;
  color: white;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;
  font-size: 0.95rem;
}

.btn:hover:not(:disabled) {
  background: #1e40af;
  transform: translateY(-1px);
  box-shadow: 0 8px 22px rgba(37, 99, 235, 0.35);
}

.btn:active:not(:disabled) {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
}

.btn:disabled {
  opacity: 0.6;
  cursor: default;
  box-shadow: none;
}

.error {
  color: #dc2626;
  font-size: 0.9rem;
}

.response-card h2 {
  margin-top: 0;
  margin-bottom: 0.75rem;
  font-size: 1.3rem;
  color: #111827;
}

.answer {
  margin-bottom: 1.25rem;
  line-height: 1.6;
  color: #1f2937;
  font-size: 1rem;
}

.sql-block summary {
  cursor: pointer;
  color: #2563eb;
  margin-bottom: 0.4rem;
  font-weight: 500;
}

.sql-block pre {
  background: #f8fafc;
  border-radius: 0.75rem;
  padding: 1rem;
  overflow-x: auto;
  border: 1px solid #e2e8f0;
  font-size: 0.9rem;
  color: #111827;
  margin-top: 0.5rem;

  text-align: left;
  white-space: pre-wrap;
  word-break: break-word;
}

.table-wrapper {
  margin-top: 1.5rem;
  overflow-x: auto;
}

.table-wrapper h3 {
  margin-bottom: 0.5rem;
  color: #111827;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.95rem;
  color: #111827;
}

th,
td {
  padding: 0.6rem 0.75rem;
  border-bottom: 1px solid #e5e7eb;
  text-align: left;
}

th {
  background: #f8fafc;
  font-weight: 600;
  color: #111827;
}

tbody tr:nth-child(odd) td {
  background: #ffffff;
}

tbody tr:nth-child(even) td {
  background: #f9fafb;
}

tbody tr:hover td {
  background: #e5f0ff;
}

.no-data {
  color: #6b7280;
  font-size: 0.9rem;
  margin-top: 0.5rem;
}
</style>
