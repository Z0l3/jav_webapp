# Napelemrendszer Telepítéseket Támogató Rendszer

## Leírás

Ez a projekt egy web-alapú alkalmazás, amely a napelemes rendszerek telepítésének támogatására szolgál. Platformot biztosít az ügyfelek, projektek, alkatrészek és a készlet kezelésére. A rendszer lehetővé teszi a felhasználói hitelesítést és jogosultságkezelést, ahol a különböző szerepkörök (admin, ügyfél, raktáros, szakember) eltérő funkcionalitásokhoz férnek hozzá.

## Használt Technológiák

### Backend

*   **Node.js:** A szerveroldali futtatókörnyezet.
*   **Express.js:** A Node.js keretrendszere az API építéséhez.
*   **mysql2:** MySQL adatbázis-illesztőprogram.
*   **bcrypt:** Jelszavak hashelésére szolgáló könyvtár.
*   **jsonwebtoken:** JWT (JSON Web Token) alapú hitelesítés megvalósításához.
*   **dotenv:** Környezeti változók kezelésére.
*   **cors:** Cross-Origin Resource Sharing engedélyezésére.

### Frontend

*   **HTML:** A weboldal szerkezete.
*   **CSS:** A weboldal stílusai.
*   **JavaScript:** A kliensoldali logika és interaktivitás.

## Telepítés és Futtatás

### 1. Adatbázis Beállítása

1.  Győződjön meg róla, hogy rendelkezik egy futó MySQL adatbázis-szerverrel.
2.  Konfigurálja az adatbázis kapcsolódási adatait a `backend/config/db.js` fájlban.
3.  Hajtsa végre az `adatbazis_kod.txt` fájlban található SQL parancsokat az adatbázis-séma és a táblák létrehozásához.
4.  A bejelentkezéshez manuálisan adjon hozzá legalább egy felhasználót a `Users` táblához. A jelszót `bcrypt` segítségével kell hashelni.

### 2. Backend Szerver Beállítása

1.  Navigáljon a `backend` könyvtárba a terminálban.
2.  Hozzon létre egy `.env` fájlt, és adjon meg egy `JWT_SECRET` értéket a tokenek aláírásához (pl. `JWT_SECRET=titkos_kulcs_123`).
3.  Futtassa az `npm install` parancsot a függőségek telepítéséhez.
4.  Futtassa a `node index.js` parancsot a szerver elindításához. A szerver a `http://localhost:3000` címen lesz elérhető.

### 3. Frontend Elérése

1.  Nyissa meg a `frontend/index.html` fájlt egy modern webböngészőben.

## API Végpontok

A rendszer a következő API végpontokat használja a `http://localhost:3000/api` alapcímen.

### Hitelesítés (`/auth`)

*   `POST /login`: Felhasználói bejelentkezés.
    *   **Request Body:** `{ "username": "...", "password": "..." }`
    *   **Response:** `{ "token": "...", "role": "..." }`

### Felhasználók (`/users`) - Csak Admin

*   `GET /`: Visszaadja az összes felhasználót.
*   `POST /`: Létrehoz egy új felhasználót.
    *   **Request Body:** `{ "username": "...", "password": "...", "role": "...", "full_name": "...", "email": "..." }`
*   `PUT /:id`: Frissíti a megadott azonosítójú felhasználót.
*   `DELETE /:id`: Törli a megadott azonosítójú felhasználót.

### Védett Admin Útvonal (`/admin`)

*   `GET /`: Példa végpont, amely csak 'admin' szerepkörrel érhető el.

## Adatbázis Séma

Az adatbázis a következő fő táblákból áll:

*   **Users:** Felhasználói fiókok, szerepkörök és hitelesítési adatok.
*   **Customers:** Ügyfelek adatai.
*   **Projects:** Napelemrendszer telepítési projektek.
*   **ProjectStatusLog:** A projektek állapotváltozásainak naplója.
*   **Categories:** Alkatrész kategóriák.
*   **Components:** A rendszerben használt alkatrészek (napelemek, inverterek, stb.).
*   **Shelves:** Raktári polcok a készletkezeléshez.
*   **Inventory:** Az alkatrészek aktuális készlete a polcokon.
*   **ProjectComponents:** Projektekhez rendelt alkatrészek.
*   **ReservedComponents:** Projektekhez lefoglalt alkatrészek.
*   **Purchases:** Beszerzési rendelések.
