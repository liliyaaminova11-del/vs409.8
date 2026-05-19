/**
 * ============================================
 * Модуль ai-checker.js
 * Нейросетевая логика для проверки кода
 * ============================================
 * 
 * ВНИМАНИЕ: Этот модуль содержит логику взаимодействия с нейросетью.
 * Ключи API и параметры модели вынесены в отдельный объект CONFIG ниже.
 * 
 * Для использования реальной нейросети необходимо:
 * 1. Получить API ключ от провайдера (OpenAI, Anthropic и т.д.)
 * 2. Заменить значение API_KEY в объекте CONFIG
 * 3. Настроить параметры модели (MODEL_NAME, TEMPERATURE и т.д.)
 * ============================================
 */

// ============================================
// КОНФИГУРАЦИЯ НЕЙРОСЕТИ (КЛЮЧИ И ПАРАМЕТРЫ)
// ============================================
// Здесь хранятся все настройки, связанные с нейросетью.
// Легко заменить для разных провайдеров или моделей.

const AI_CONFIG = {
    // Ключ API для аутентификации
    // ВАЖНО: Не используйте реальные ключи в коде!
    // Замените на ваш ключ или используйте переменную окружения
    API_KEY: 'ВАШ_КЛЮЧ_ЗДЕСЬ',
    
    // Название модели для генерации
    MODEL_NAME: 'gpt-3.5-turbo',
    
    // URL endpoint для API
    API_URL: 'https://api.openai.com/v1/chat/completions',
    
    // Параметры генерации
    TEMPERATURE: 0.3,        // Насколько случайный ответ (0-2)
    MAX_TOKENS: 1000,       // Максимальная длина ответа
    TOP_P: 1,               // Nucleus sampling
    
    // Таймаут запроса в миллисекундах
    TIMEOUT: 30000
};

// ============================================
// СИСТЕМНЫЙ ПРОМПТ (Инструкции для нейросети)
// ============================================
// Этот промпт определяет, как нейросеть должна анализировать код

const SYSTEM_PROMPT = `Ты - экспертный проверяющий код JavaScript. Твоя задача:
1. Проанализировать код пользователя
2. Проверить его на соответствие задаче
3. Найти ошибки и объяснить их
4. Дать рекомендации по улучшению

Формат ответа:
- Если код верный: "ВЕРНО" + краткое объяснение
- Если есть ошибки: список ошибок с пояснениями
- Давайconstructive обратную связь

Ты должен отвечать на русском языке.`;

// ============================================
// ФУНКЦИИ ДЛЯ РАБОТЫ С НЕЙРОСЕТЬЮ
// ============================================

/**
 * Отправляет код на проверку нейросетью
 * @param {string} userCode - Код пользователя для проверки
 * @param {object} task - Объект задачи с описанием и критериями
 * @returns {Promise} - Результат проверки
 */
async function checkCodeWithAI(userCode, task) {
    // Проверяем, что API ключ настроен
    if (AI_CONFIG.API_KEY === 'ВАШ_КЛЮЧ_ЗДЕСЬ' || !AI_CONFIG.API_KEY) {
        console.warn('API ключ не настроен. Используется fallback проверка.');
        return checkCodeFallback(userCode, task);
    }

    // Формируем промпт для нейросети
    const userPrompt = `Задача: ${task.description}
Код пользователя:
${userCode}

Проанализируй этот код и определи, правильно ли он решает задачу.`;

    try {
        // Выполняем запрос к API нейросети
        const response = await makeAIRequest(userPrompt);
        return parseAIResponse(response, task);
    } catch (error) {
        console.error('Ошибка при запросе к нейросети:', error);
        return {
            success: false,
            errors: [{
                type: 'system',
                message: 'Произошла ошибка при проверке кода. Используется резервная проверка.',
                details: error.message
            }],
            fallback: true
        };
    }
}

/**
 * Выполняет HTTP запрос к API нейросети
 * @param {string} userPrompt - Промпт пользователя
 * @returns {Promise} - Ответ от API
 */
async function makeAIRequest(userPrompt) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), AI_CONFIG.TIMEOUT);

    try {
        const response = await fetch(AI_CONFIG.API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AI_CONFIG.API_KEY}`
            },
            body: JSON.stringify({
                model: AI_CONFIG.MODEL_NAME,
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: userPrompt }
                ],
                temperature: AI_CONFIG.TEMPERATURE,
                max_tokens: AI_CONFIG.MAX_TOKENS,
                top_p: AI_CONFIG.TOP_P
            }),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
}

/**
 * Парсит ответ от нейросети в структурированный результат
 * @param {string} aiResponse - Ответ от нейросети
 * @param {object} task - Задача для контекста
 * @returns {object} - Структурированный результат
 */
function parseAIResponse(aiResponse, task) {
    // Проверяем, содержит ли ответ признаки успеха
    const isCorrect = aiResponse.toLowerCase().includes('верно') || 
                     aiResponse.toLowerCase().includes('правильно') ||
                     aiResponse.toLowerCase().includes('корректно');

    if (isCorrect && !aiResponse.toLowerCase().includes('ошибк')) {
        return {
            success: true,
            message: aiResponse,
            isCorrect: true
        };
    }

    // Извлекаем ошибки из ответа
    const errors = extractErrorsFromResponse(aiResponse);

    return {
        success: false,
        message: aiResponse,
        errors: errors,
        isCorrect: false
    };
}

/**
 * Извлекает ошибки из текстового ответа нейросети
 * @param {string} response - Ответ нейросети
 * @returns {Array} - Массив ошибок
 */
function extractErrorsFromResponse(response) {
    const errors = [];
    
    // Простая логика извлечения ошибок
    // В реальной реализации здесь может быть более сложная логика
    
    const lines = response.split('\n');
    let currentError = null;

    for (const line of lines) {
        if (line.includes('ошибк') || line.includes('проблем') || line.includes('неверно')) {
            if (!currentError) {
                currentError = { type: 'analysis', message: '', description: '' };
            }
            currentError.message += line + ' ';
        }
    }

    if (currentError) {
        errors.push(currentError);
    }

    return errors.length > 0 ? errors : [{ type: 'general', message: response }];
}

// ============================================
// FALLBACK ПРОВЕРКА (Когда нет доступа к API)
// ============================================

/**
 * Резервная проверка кода без использования нейросети
 * Использует простые алгоритмы сопоставления
 * @param {string} userCode - Код пользователя
 * @param {object} task - Задача
 * @returns {object} - Результат проверки
 */
function checkCodeFallback(userCode, task) {
    const normalizedCode = normalizeCode(userCode);
    const errors = [];

    // Проверка на пустой код
    if (!normalizedCode.trim()) {
        return {
            success: false,
            errors: [{
                type: 'empty',
                message: 'Код пустой',
                description: 'Пожалуйста, введите код для проверки'
            }],
            isCorrect: false,
            fallback: true
        };
    }

    // Проверка на наличие ключевых элементов
    const requiredElements = getRequiredElements(task);

    for (const element of requiredElements) {
        if (!normalizedCode.includes(element)) {
            errors.push({
                type: 'missing',
                message: `Отсутствует: ${element.description}`,
                description: `Для решения этой задачи нужно использовать ${element.description}`
            });
        }
    }

    // Проверка на типичные ошибки
    const commonErrors = checkCommonErrors(normalizedCode);
    errors.push(...commonErrors);

    // Проверка: если ошибок нет - код верный
    if (errors.length === 0) {
        return {
            success: true,
            message: 'Код выглядит корректно! Однако для полной уверенности рекомендуется настроить подключение к нейросети.',
            isCorrect: true,
            fallback: true
        };
    }

    return {
        success: false,
        errors: errors,
        isCorrect: false,
        fallback: true,
        message: 'Найдены проблемы в коде:'
    };
}

/**
 * Возвращает требуемые элементы для конкретной задачи
 * @param {object} task - Задача
 * @returns {Array} - Массив требуемых элементов
 */
function getRequiredElements(task) {
    const elements = [];

    switch (task.id) {
        case 1: // Hello World
            if (!normalizeCode(task.expectedCode[0]).includes('console.log')) {
                elements.push({ description: 'console.log()' });
            }
            if (!normalizeCode(task.expectedCode[0]).includes('hello')) {
                elements.push({ description: 'текст "Hello, World!"' });
            }
            break;
        case 2: // Сложение
            if (!normalizedCodeIncludes(normalizedCode, 'a') && 
                !normalizedCodeIncludes(normalizedCode, 'b')) {
                elements.push({ description: 'переменные a и b' });
            }
            if (!normalizedCodeIncludes(normalizedCode, '+')) {
                elements.push({ description: 'оператор сложения +' });
            }
            break;
        case 3: // Условие
            if (!normalizedCodeIncludes(normalizedCode, 'if')) {
                elements.push({ description: 'условие if' });
            }
            break;
        case 4: // Цикл
            if (!normalizedCodeIncludes(normalizedCode, 'for')) {
                elements.push({ description: 'цикл for' });
            }
            break;
        case 5: // Функция
            if (!normalizedCodeIncludes(normalizedCode, 'function') ||
                !normalizedCodeIncludes(normalizedCode, 'greet')) {
                elements.push({ description: 'функция greet()' });
            }
            break;
    }

    return elements;
}

function normalizedCodeIncludes(code, str) {
    return code.includes(str.toLowerCase());
}

/**
 * Проверяет код на типичные ошибки
 * @param {string} code - Нормализованный код
 * @returns {Array} - Массив найденных ошибок
 */
function checkCommonErrors(code) {
    const errors = [];

    // Незакрытые скобки (простая проверка)
    const openBrackets = (code.match(/\{/g) || []).length;
    const closeBrackets = (code.match(/\}/g) || []).length;
    if (openBrackets !== closeBrackets) {
        errors.push({
            type: 'syntax',
            message: 'Несовпадение скобок',
            description: `Количество открывающих (${openBrackets}) и закрывающих (${closeBrackets}) скобок не совпадает`
        });
    }

    // Незакрытые скобки для вызовов функций
    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
        errors.push({
            type: 'syntax',
            message: 'Несовпадение круглых скобок',
            description: 'Количество открывающих и закрывающих скобок не совпадает'
        });
    }

    // Отсутствие точки с запятой (предупреждение)
    if (code.includes('console.log') && !code.includes(';')) {
        errors.push({
            type: 'style',
            message: 'Рекомендация по стилю',
            description: 'Желательно ставить точку с запятой в конце statements'
        });
    }

    return errors;
}

/**
 * Нормализует код для сравнения
 * Удаляет пробелы, приводит к нижнему регистру
 * @param {string} code - Исходный код
 * @returns {string} - Нормализованный код
 */
function normalizeCode(code) {
    return code
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}();,])\s*/g, '$1')
        .trim();
}

// ============================================
// ЭКСПОРТ ФУНКЦИЙ
// ============================================

// Делаем функции доступными глобально
window.checkCodeWithAI = checkCodeWithAI;
window.checkCodeFallback = checkCodeFallback;
window.AI_CONFIG = AI_CONFIG;