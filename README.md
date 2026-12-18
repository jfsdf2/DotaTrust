# DotaTrust

MVP веб-приложения для анализа публичных аккаунтов Dota 2.

## Требования
- Node.js 22
- npm

## Запуск
1. Скопируйте `backend/.env.example` в `backend/.env`.
2. При необходимости добавьте OpenDota API key в `backend/.env`.
3. В корне проекта выполните:
   ```bash
   npm install
   npm run install:all
   npm run dev
   ```
4. Frontend: http://localhost:5173
5. Backend health-check: http://localhost:3000/api/health

Можно запускать backend и frontend отдельно:
- `npm run dev --prefix backend`
- `npm run dev --prefix frontend`

## Steam ID
В поле можно вставить Steam32 Account ID или Steam64 ID. Steam64 преобразуется в Steam32 на backend.

## API
- `GET /api/health`
- `GET /api/players/:steamId`
- `GET /api/players/:steamId/matches`
- `GET /api/players/:steamId/metrics`
- `GET /api/players/:steamId/verdict`

## Важные ограничения
Оценка смурфинга — эвристическая и не доказывает нарушение правил. На неё влияют доступность публичной статистики, размер выборки и полнота данных OpenDota. Матчи без распарсенных подробностей могут не содержать GPM/XPM/KDA.

OpenDota API доступен без ключа в рамках бесплатных ограничений; ключ повышает лимиты. Ключ хранится только на backend.

## 3D-модель
Компонент `HeroModel.jsx` изолирован от аналитики. Интеграция `dota-loadout` требует проверки версии пакета и его актуального API. В MVP компонент имеет безопасный fallback, если пакет или ассеты недоступны. Не добавляйте неподтверждённые методы веб-компонента: сверяйте их с документацией выбранной версии.
