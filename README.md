# Vehicle Management System (FleetDeck)

System zarządzania flotą pojazdów z pełnym wsparciem dla rezerwacji, napraw, ubezpieczeń, dokumentów oraz funkcji car-sharingu.

## 📋 Spis treści

- [Technologie](#technologie)
- [Architektura](#architektura)
- [Funkcjonalności](#funkcjonalności)
- [Wymagania](#wymagania)
- [Instalacja](#instalacja)
- [Konfiguracja](#konfiguracja)
- [Baza danych](#baza-danych)
- [Uruchomienie](#uruchomienie)
- [API i zewnętrzne serwisy](#api-i-zewnętrzne-serwisy)
- [Struktura projektu](#struktura-projektu)
- [Skrypty pomocnicze](#skrypty-pomocnicze)
- [Bezpieczeństwo](#bezpieczeństwo)
- [Licencja](#licencja)
- [Rozwiązywanie problemów](#rozwiązywanie-problemów)
- [Dodatkowe zasoby](#dodatkowe-zasoby)

## 🛠 Technologie

### Backend

- **Node.js** - środowisko wykonawcze
- **TypeScript** - język programowania
- **Express.js** - framework webowy
- **MongoDB** - baza danych NoSQL
- **Mongoose** - ODM dla MongoDB
- **Passport.js** - autentykacja (JWT, Microsoft OAuth)
- **Swagger** - dokumentacja API
- **AWS SDK** - integracja z Amazon S3
- **Nodemailer** - wysyłanie emaili
- **Sharp** - przetwarzanie obrazów
- **Multer** - obsługa uploadu plików

### Frontend

- **React 19** - biblioteka UI
- **TypeScript** - język programowania
- **Vite** - narzędzie buildowe
- **Redux Toolkit** - zarządzanie stanem
- **React Router** - routing
- **Tailwind CSS** - framework CSS
- **shadcn/ui** - biblioteka komponentów UI (zbudowana na Radix UI)
- **React Hook Form** - zarządzanie formularzami
- **Zod** - walidacja schematów
- **Recharts** - wykresy i wizualizacje
- **Date-fns** - obsługa dat
- **Axios** - klient HTTP

## 🏗 Architektura

Aplikacja składa się z dwóch głównych części:

- **Backend** (`/backend`) - RESTful API w Node.js/Express
- **Frontend** (`/frontend`) - Single Page Application w React

Komunikacja między frontendem a backendem odbywa się przez REST API z autentykacją JWT.

## ✨ Funkcjonalności

- **Zarządzanie pojazdami** - dodawanie, edycja, usuwanie pojazdów z możliwością dodawania zdjęć
- **Rezerwacje** - system rezerwacji pojazdów z kalendarzem
- **Naprawy** - śledzenie napraw i serwisów pojazdów
- **Ubezpieczenia** - zarządzanie polisami ubezpieczeniowymi
- **Dokumenty** - przechowywanie i zarządzanie dokumentami pojazdów
- **Car-sharing** - funkcje współdzielenia pojazdów
- **Pracownicy i działy** - zarządzanie strukturą organizacyjną
- **Lokalizacje** - zarządzanie lokalizacjami pojazdów
- **Raporty** - generowanie raportów i statystyk
- **Powiadomienia** - system powiadomień o ważnych wydarzeniach
- **Audit logs** - logowanie operacji dla celów audytowych
- **Multi-tenant** - wsparcie dla wielu organizacji (tenantów)
- **Autentykacja** - logowanie przez email/hasło lub Microsoft OAuth

## 📦 Wymagania

- **Node.js** >= 18.x
- **npm** >= 9.x lub **yarn**
- **MongoDB** >= 6.x (lokalnie lub MongoDB Atlas)
- **Git**

## 🚀 Instalacja

### 1. Sklonuj repozytorium

```bash
git clone <repository-url>
cd fleetdeck
```

### 2. Zainstaluj zależności

#### Backend

```bash
cd backend
npm install
# lub
yarn install
```

#### Frontend

```bash
cd frontend
npm install
# lub
yarn install
```

## ⚙️ Konfiguracja

### Backend - Zmienne środowiskowe

Utwórz plik `.env` w katalogu `backend/` z następującymi zmiennymi:

> **Wskazówka**: Możesz wygenerować bezpieczne losowe klucze używając:
>
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```
>
> Użyj tego dla `JWT_SECRET`, `JWT_REFRESH_SECRET`, `JWT_RESET_PASSWORD_SECRET` i `SESSION_SECRET`.

```env
# Środowisko
NODE_ENV=development

# MongoDB
MONGODB_PASSWORD=twoje_haslo_mongodb

# JWT
JWT_SECRET=twoj_sekretny_klucz_jwt
JWT_REFRESH_SECRET=twoj_sekretny_klucz_refresh
JWT_RESET_PASSWORD_SECRET=twoj_sekretny_klucz_reset

# Session
SESSION_SECRET=twoj_sekretny_klucz_sesji

# Microsoft OAuth (opcjonalne)
MICROSOFT_CLIENT_ID=twoj_client_id
MICROSOFT_CLIENT_SECRET=twoj_client_secret
MICROSOFT_REDIRECT_URI=http://localhost:8080/auth/microsoft/callback
MICROSOFT_TENANT=common

# SMTP (wysyłanie emaili - wymagane, domyślna metoda)
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=twoj_email
SMTP_PASS=twoje_haslo_smtp

# Frontend URL
FRONTEND_URL=http://localhost:5173

# AWS S3 (opcjonalne - do przechowywania plików)
AWS_REGION=eu-central-1
AWS_ACCESS_KEY_ID=twoj_access_key
AWS_SECRET_ACCESS_KEY=twoj_secret_key
S3_BUCKET=nazwa_bucketa

# Mailgun (opcjonalne - fallback/alternatywa dla SMTP)
# Jeśli MAIL_USE_API=true, aplikacja użyje Mailgun API zamiast SMTP
# Jeśli SMTP się nie powiedzie (błędy sieciowe), automatycznie przełączy się na Mailgun
MAILGUN_DOMAIN=twoja_domena
MAILGUN_API_KEY=twoj_api_key
MAILGUN_REGION=eu
MAILGUN_API_BASE_URL=
MAIL_USE_API=false

# HTTPS (tylko dla developmentu)
PRIVATE_KEY_PATH=./certs/key.pem
PUBLIC_CERT_PATH=./certs/cert.pem
```

### Frontend - Zmienne środowiskowe

Utwórz plik `.env` w katalogu `frontend/` z następującymi zmiennymi:

```env
VITE_API_URL=http://localhost:8080
```

Dla produkcji:

```env
VITE_API_URL=https://twoj-backend-url.com
```

## 🗄 Baza danych

### Lokalna instalacja MongoDB

1. Zainstaluj MongoDB zgodnie z [oficjalną dokumentacją](https://www.mongodb.com/docs/manual/installation/)
2. Uruchom serwer MongoDB:
   ```bash
   mongod
   ```
3. Baza danych zostanie automatycznie utworzona przy pierwszym połączeniu

### MongoDB Atlas (produkcja)

1. Utwórz konto na [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Utwórz klaster
3. Skonfiguruj dostęp i pobierz connection string
4. Zaktualizuj `MONGODB_PASSWORD` w pliku `.env`

## ▶️ Uruchomienie

### Backend

#### Tryb development

```bash
cd backend
npm run dev
```

Serwer uruchomi się na `https://localhost:8080` (HTTPS w trybie development) lub `http://localhost:8080` (produkcja).

#### Tryb produkcji

```bash
cd backend
npm run build
npm start
```

### Frontend

#### Tryb development

```bash
cd frontend
npm run dev
```

Aplikacja będzie dostępna na `http://localhost:5173`

#### Tryb produkcji

```bash
cd frontend
npm run build
npm run preview
```

### Uruchomienie obu jednocześnie

Z głównego katalogu projektu:

```bash
# Terminal 1 - Backend
npm run b

# Terminal 2 - Frontend
npm run f
```

## 🔌 API i zewnętrzne serwisy

### REST API

Backend udostępnia następujące endpointy:

- `/auth` - autentykacja i autoryzacja
- `/users` - zarządzanie użytkownikami
- `/tenants` - zarządzanie organizacjami
- `/employees` - zarządzanie pracownikami
- `/locations` - zarządzanie lokalizacjami
- `/departments` - zarządzanie działami
- `/vehicles` - zarządzanie pojazdami
- `/reservations` - zarządzanie rezerwacjami
- `/repairs` - zarządzanie naprawami
- `/insurances` - zarządzanie ubezpieczeniami
- `/reports` - raporty
- `/car-sharing` - funkcje car-sharingu
- `/documents` - zarządzanie dokumentami
- `/notifications` - powiadomienia
- `/audit-logs` - logi audytowe

### Dokumentacja API (Swagger)

Po uruchomieniu backendu, dokumentacja Swagger jest dostępna pod adresem:

- Development: `https://localhost:8080/api-docs`
- Produkcja: `http://localhost:8080/api-docs`

### Zewnętrzne API i serwisy

#### Microsoft OAuth 2.0

- **Cel**: Logowanie przez Microsoft Account
- **Endpoint**: `/auth/microsoft`
- **Wymagane zmienne**: `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_REDIRECT_URI`, `MICROSOFT_TENANT`

#### Amazon S3

- **Cel**: Przechowywanie zdjęć pojazdów i dokumentów
- **Wymagane zmienne**: `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET`

#### SMTP (wymagane) / Mailgun (opcjonalne)

- **Cel**: Wysyłanie emaili (zaproszenia, reset hasła)
- **Domyślna metoda**: SMTP przez Nodemailer
- **SMTP** (wymagane): `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- **Mailgun** (opcjonalne - fallback/alternatywa):
  - Jeśli `MAIL_USE_API=true`, używa bezpośrednio Mailgun API zamiast SMTP
  - Jeśli SMTP się nie powiedzie (błędy sieciowe), automatycznie przełącza się na Mailgun API
  - Wymagane zmienne: `MAILGUN_DOMAIN`, `MAILGUN_API_KEY`, `MAILGUN_REGION`

## 📁 Struktura projektu

```
fleetdeck/
├── backend/
│   ├── src/
│   │   ├── configs/          # Konfiguracje (Passport, S3)
│   │   ├── controllers/       # Kontrolery API
│   │   ├── docs/             # Dokumentacja Swagger
│   │   ├── jobs/             # Zadania cykliczne
│   │   ├── middlewares/      # Middleware Express
│   │   ├── models/           # Modele Mongoose
│   │   ├── routes/           # Definicje tras
│   │   ├── services/         # Logika biznesowa
│   │   ├── scripts/          # Skrypty pomocnicze
│   │   ├── types/            # Definicje typów TypeScript
│   │   ├── utils/            # Funkcje pomocnicze
│   │   └── index.ts          # Punkt wejścia
│   ├── dist/                 # Skompilowany kod (produkcja)
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── @types/           # Definicje typów
│   │   ├── auth/             # Komponenty autentykacji
│   │   ├── components/       # Komponenty React
│   │   ├── enums/            # Enumeracje
│   │   ├── hooks/            # Custom hooks
│   │   ├── lib/              # Biblioteki pomocnicze
│   │   ├── pages/            # Strony aplikacji
│   │   ├── providers/        # Context providers
│   │   ├── routes/           # Konfiguracja routingu
│   │   ├── store/            # Redux store i services
│   │   ├── utils/            # Funkcje pomocnicze
│   │   └── index.tsx         # Punkt wejścia
│   ├── public/               # Pliki statyczne
│   ├── dist/                 # Zbudowana aplikacja
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
└── package.json              # Skrypty główne
```

## 🔧 Skrypty pomocnicze

### Backend

```bash
# Development z hot-reload
npm run dev

# Build do produkcji
npm run build

# Uruchomienie produkcji
npm start

# Seed danych demo
npm run seed:demo

# Seed danych demo z resetem
npm run seed:demo:reset
```

### Frontend

```bash
# Development server
npm run dev

# Build do produkcji
npm run build

# Preview builda produkcyjnego
npm run preview

# Linting
npm run lint
```

## 🔐 Bezpieczeństwo

- Autentykacja oparta na JWT (access token + refresh token)
- Hasła hashowane przy użyciu bcrypt
- OAuth 2.0 dla logowania przez Microsoft
- CORS skonfigurowany dla określonych domen
- HTTPS w trybie development (mkcert)
- Walidacja danych wejściowych
- Audit logs dla operacji krytycznych

## 📝 Licencja

Non-Commercial License - zobacz plik [LICENSE](LICENSE) w głównym katalogu projektu.

**Uwaga:** Ta licencja **nie zezwala na komercyjne użycie** tego oprogramowania. Dla komercyjnego użycia, prosimy o kontakt z właścicielem projektu w celu uzyskania osobnej licencji.

## 🐛 Rozwiązywanie problemów

### Backend nie łączy się z MongoDB

- Sprawdź, czy MongoDB jest uruchomiony lokalnie (`mongod`)
- Dla MongoDB Atlas: sprawdź connection string i hasło
- Sprawdź, czy `MONGODB_PASSWORD` jest poprawnie zakodowane w URL (używa `encodeURIComponent`)

### Błędy CORS

- Upewnij się, że `FRONTEND_URL` w backendzie `.env` odpowiada URL frontendu
- Sprawdź konfigurację CORS w `backend/src/index.ts`

### Problemy z HTTPS w development

- Certyfikaty są automatycznie generowane przez `mkcert`
- Jeśli masz problemy, możesz wygenerować własne certyfikaty i ustawić ścieżki w `.env`

### Błędy autentykacji

- Sprawdź, czy wszystkie JWT secrets są ustawione i mają minimum 32 znaki
- Sprawdź, czy tokeny nie wygasły (sprawdź czas życia tokenów w kodzie)

### Problemy z wysyłaniem emaili

- **SMTP jest domyślną metodą** - sprawdź konfigurację `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- Sprawdź, czy port SMTP jest poprawny (587 dla TLS, 465 dla SSL, 25 dla unencrypted)
- Jeśli SMTP się nie powiedzie, aplikacja automatycznie spróbuje użyć Mailgun API (jeśli skonfigurowane)
- Aby wymusić użycie Mailgun API, ustaw `MAIL_USE_API=true`
- Sprawdź, czy Twój dostawca SMTP pozwala na połączenia z platform cloud (może wymagać whitelistowania IP)

### Problemy z uploadem plików do S3

- Sprawdź, czy credentials AWS są poprawne
- Sprawdź, czy bucket istnieje i masz odpowiednie uprawnienia
- Sprawdź region AWS

## 📚 Dodatkowe zasoby

- [MongoDB Documentation](https://www.mongodb.com/docs/)
- [Express.js Documentation](https://expressjs.com/)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Vite Documentation](https://vitejs.dev/)

## 👥 Autorzy

- Karol Barzowski
- Grzegorz Perkowski
- Albert Dąbrowski
- Bartosz Rożyk

---

**Uwaga**: Przed uruchomieniem w środowisku produkcyjnym upewnij się, że:

- Wszystkie zmienne środowiskowe są poprawnie skonfigurowane
- Baza danych jest zabezpieczona
- Certyfikaty SSL są prawidłowo skonfigurowane
- Wszystkie zewnętrzne serwisy (S3, SMTP, OAuth) są skonfigurowane
- Wszystkie sekretne klucze są wygenerowane i bezpieczne
