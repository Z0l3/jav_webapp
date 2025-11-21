# Frontend Dokumentáció

Ez a dokumentáció a napelem rendszer támogató alkalmazás frontend részének felépítését és működését mutatja be.

## Fájlok áttekintése

A frontend három fő fájlból áll:
-   `index.html`: Az alkalmazás fő HTML struktúrája.
-   `style.css`: Az alkalmazás stíluslapja.
-   `script.js`: Az alkalmazás interaktív logikája és a backenddel való kommunikáció.

---

## `index.html` - Az alkalmazás struktúrája

Ez a fájl definiálja az alkalmazás felhasználói felületének (UI) alapvető szerkezetét.

### Fő részek:

1.  **`<head>`:**
    *   Metaadatokat tartalmaz (karakterkódolás, nézetport beállítások).
    *   Az oldal címe (`<title>`).
    *   Hivatkozás a `style.css` stíluslapra.

2.  **`<header>`:**
    *   Az alkalmazás címe (`<h1>`).
    *   **`<nav>` (Navigációs menü):**
        *   Tartalmazza az összes fő navigációs linket, amelyek az alkalmazás különböző szekcióihoz vezetnek.
        *   Linkek: `Bejelentkezés`, `Vezérlőpult`, `Projektek`, `Ügyfelek`, `Készlet`, `Alkatrészek`, `Beszerzések`, `Felhasználók`, `Kijelentkezés`.
        *   A linkek `href` attribútumai a `<main>` szekciók `id`-jaira mutatnak (pl. `#dashboard`).

3.  **`<main>`:**
    *   Ez az alkalmazás fő tartalomterülete, ahol az egyes funkcionális szekciók találhatók.
    *   Minden szekció egy `<section>` tag, egyedi `id` attribútummal (pl. `id="login"`, `id="dashboard"`).
    *   Alapértelmezetten a legtöbb szekció `display:none;` stílussal van elrejtve, és a `script.js` kezeli a megjelenítésüket.

    #### Szekciók:

    *   **`id="login"` (Bejelentkezés):**
        *   Bejelentkezési űrlap `(id="login-form")` felhasználónév és jelszó mezőkkel.
    *   **`id="dashboard"` (Vezérlőpult):**
        *   Üdvözlő üzenet és egy `div (id="dashboard-stats")` a statisztikák megjelenítésére (Aktív Projektek, Alacsony Készlet, Összes Ügyfél).
    *   **`id="projects"` (Projektek):**
        *   "Projektek betöltése" gomb `(id="load-projects")`.
        *   `div (id="project-list")` a projektek listájának megjelenítésére.
    *   **`id="customers"` (Ügyfelek):**
        *   "Ügyfelek betöltése" gomb `(id="load-customers")`.
        *   `div (id="customer-list")` az ügyfelek listájának megjelenítésére.
        *   "Új ügyfél létrehozása" űrlap `(id="create-customer-form")` név, email, telefon, cím mezőkkel.
    *   **`id="inventory"` (Készlet):**
        *   Keresőmező `(id="inventory-search-input")` és "Keresés" gomb `(id="inventory-search-btn")`.
        *   "Készlet betöltése" gomb `(id="load-inventory")`.
        *   `div (id="inventory-list")` a készletelemek listájának megjelenítésére.
        *   "Új készlet elem létrehozása" űrlap `(id="create-inventory-form")` alkatrész ID, mennyiség, polc ID mezőkkel.
    *   **`id="components"` (Alkatrészek):**
        *   "Alkatrészek betöltése" gomb `(id="load-components")`.
        *   `div (id="component-list")` az alkatrészek listájának megjelenítésére.
        *   "Új alkatrész létrehozása" űrlap `(id="create-component-form")` név, kategória ID, egységár, max/polc mezőkkel.
    *   **`id="purchases"` (Beszerzések):**
        *   "Beszerzések betöltése" gomb `(id="load-purchases")`.
        *   `div (id="purchase-list")` a beszerzések listájának megjelenítésére.
        *   "Új beszerzés rögzítése" űrlap `(id="create-purchase-form")` alkatrész ID, rendelt mennyiség, egységár mezőkkel.
    *   **`id="users"` (Felhasználók Kezelése):**
        *   "Felhasználók betöltése" gomb `(id="load-users")`.
        *   `div (id="user-list")` a felhasználók listájának megjelenítésére.
        *   "Új felhasználó létrehozása" űrlap `(id="create-user-form")` felhasználónév, jelszó, szerepkör, teljes név, email mezőkkel.

4.  **`<footer>`:**
    *   Az alkalmazás lábléce.

---

## `style.css` - Az alkalmazás stílusa

Ez a fájl tartalmazza az alkalmazás vizuális megjelenéséért felelős CSS szabályokat. Meghatározza az elemek elrendezését, színeit, betűtípusait és egyéb vizuális tulajdonságait.

---

## `script.js` - Az alkalmazás logikája

Ez a JavaScript fájl felelős az alkalmazás interaktív viselkedéséért, a felhasználói felület dinamikus frissítéséért és a backend API-val való kommunikációért.

### Fő funkciók és eseménykezelők:

1.  **`DOMContentLoaded` eseményfigyelő:**
    *   Ez a fő belépési pont, amely biztosítja, hogy a JavaScript kód csak azután fusson le, miután a teljes HTML dokumentum betöltődött és feldolgozásra került.

2.  **Navigációs logika:**
    *   A `navLinks` (navigációs linkek) kattintási eseményeit figyeli.
    *   Amikor egy linkre kattintanak, megakadályozza az alapértelmezett böngésző viselkedést (oldal újratöltése).
    *   Elrejti az összes `<main>` szekciót, majd megjeleníti azt a szekciót, amelynek `id`-je megegyezik a kattintott link `href` attribútumával.
    *   Ha a `Vezérlőpult` fülre kattintanak, meghívja a `loadDashboardStats()` függvényt.

3.  **Bejelentkezés (`login-form`):**
    *   Figyeli a bejelentkezési űrlap elküldését.
    *   Elküldi a felhasználónevet és jelszót a backend `/api/auth/login` végpontjára egy `POST` kéréssel.
    *   Sikeres bejelentkezés esetén:
        *   Elmenti a kapott JWT tokent (`token`) és a felhasználó szerepkörét (`userRole`) a `localStorage`-ba.
        *   `alert` üzenetet jelenít meg.
        *   Elrejti a bejelentkezési szekciót és megjeleníti a vezérlőpultot.
        *   Meghívja a `loadDashboardStats()` függvényt.
    *   Sikertelen bejelentkezés esetén hibaüzenetet jelenít meg.

4.  **Kijelentkezés (`logout-link`):**
    *   Figyeli a kijelentkezés link kattintását.
    *   Törli a `token` és `userRole` adatokat a `localStorage`-ból.
    *   `alert` üzenetet jelenít meg.
    *   Visszaállítja a felületet a bejelentkezési oldalra.

5.  **Vezérlőpult statisztikák (`loadDashboardStats()`):**
    *   Aszinkron függvény, amely lekéri az összefoglaló statisztikákat a backend `/api/dashboard` végpontjáról.
    *   Frissíti a `dashboard` szekcióban lévő `stat-active-projects`, `stat-low-stock`, `stat-total-customers` elemek tartalmát.

6.  **Felhasználókezelés (`users` szekció):**
    *   **`loadUsersButton`:** Lekéri az összes felhasználót a backend `/api/users` végpontjáról, és meghívja a `displayUsers()` függvényt.
    *   **`createUserForm`:** Figyeli az új felhasználó létrehozása űrlap elküldését. Elküldi az adatokat a backend `/api/users` végpontjára egy `POST` kéréssel. Sikeres létrehozás után `alert` üzenetet jelenít meg, üríti az űrlapot és újratölti a felhasználók listáját.
    *   **`displayUsers(users)`:** Dinamikusan generál egy HTML táblázatot a felhasználók listájából. Minden felhasználó mellett megjelenít egy "Törlés" gombot.
    *   **Felhasználó törlése:** A `userListDiv`-en delegált eseményfigyelő figyeli a "Törlés" gombok kattintását. Megerősítés után `DELETE` kérést küld a backend `/api/users/:id` végpontjára, majd frissíti a listát.

7.  **Projektkezelés (`projects` szekció):**
    *   **`loadProjectsButton`:** Lekéri az összes projektet a backend `/api/projects` végpontjáról, és meghívja a `displayProjects()` függvényt.
    *   **`displayProjects(projects)`:** Dinamikusan generál egy HTML táblázatot a projektek listájából. Minden projekt mellett megjelenít egy legördülő menüt a státusz módosításához és egy "Státusz frissítése" gombot.
    *   **Projekt státusz frissítése:** A `projectListDiv`-en delegált eseményfigyelő figyeli a "Státusz frissítése" gombok kattintását. Lekéri az új státuszt, `PUT` kérést küld a backend `/api/projects/:id/status` végpontjára, majd frissíti a listát.

8.  **Készletkezelés (`inventory` szekció):**
    *   **`loadInventory(searchTerm)`:** Lekéri a készletelemeket a backend `/api/inventory` végpontjáról. Támogatja az opcionális `searchTerm` paramétert a kereséshez.
    *   **`loadInventoryButton`:** Meghívja a `loadInventory()` függvényt paraméter nélkül.
    *   **`inventorySearchBtn`:** Lekéri a keresési kifejezést az `inventorySearchInput`-ból, és meghívja a `loadInventory()` függvényt a keresési kifejezéssel.
    *   **`createInventoryForm`:** Figyeli az új készletelem létrehozása űrlap elküldését. Elküldi az adatokat a backend `/api/inventory` végpontjára egy `POST` kéréssel. Sikeres létrehozás után `alert` üzenetet jelenít meg, üríti az űrlapot és újratölti a készletlistát.
    *   **`displayInventory(inventory)`:** Dinamikusan generál egy HTML táblázatot a készletelemek listájából. Minden elem mellett megjelenít egy beviteli mezőt a mennyiség módosításához, egy "Frissítés" gombot és egy "Törlés" gombot.
    *   **Készlet mennyiség frissítése:** Az `inventoryListDiv`-en delegált eseményfigyelő figyeli a "Frissítés" gombok kattintását. Lekéri az új mennyiséget, `PUT` kérést küld a backend `/api/inventory/:id` végpontjára, majd frissíti a listát.
    *   **Készlet elem törlése:** Az `inventoryListDiv`-en delegált eseményfigyelő figyeli a "Törlés" gombok kattintását. Megerősítés után `DELETE` kérést küld a backend `/api/inventory/:id` végpontjára, majd frissíti a listát.

9.  **Ügyfélkezelés (`customers` szekció):**
    *   **`loadCustomersButton`:** Lekéri az összes ügyfelet a backend `/api/customers` végpontjáról, és meghívja a `displayCustomers()` függvényt.
    *   **`createCustomerForm`:** Figyeli az új ügyfél létrehozása űrlap elküldését. Elküldi az adatokat a backend `/api/customers` végpontjára egy `POST` kéréssel. Sikeres létrehozás után `alert` üzenetet jelenít meg, üríti az űrlapot és újratölti az ügyfelek listáját.
    *   **`displayCustomers(customers)`:** Dinamikusan generál egy HTML táblázatot az ügyfelek listájából.

10. **Alkatrészkezelés (`components` szekció):**
    *   **`loadComponentsButton`:** Lekéri az összes alkatrészt a backend `/api/components` végpontjáról, és meghívja a `displayComponents()` függvényt.
    *   **`createComponentForm`:** Figyeli az új alkatrész létrehozása űrlap elküldését. Elküldi az adatokat a backend `/api/components` végpontjára egy `POST` kéréssel. Sikeres létrehozás után `alert` üzenetet jelenít meg, üríti az űrlapot és újratölti az alkatrészek listáját.
    *   **`displayComponents(components)`:** Dinamikusan generál egy HTML táblázatot az alkatrészek listájából.

11. **Beszerzéskezelés (`purchases` szekció):**
    *   **`loadPurchasesButton`:** Lekéri az összes beszerzést a backend `/api/purchases` végpontjáról, és meghívja a `displayPurchases()` függvényt.
    *   **`createPurchaseForm`:** Figyeli az új beszerzés rögzítése űrlap elküldését. Elküldi az adatokat a backend `/api/purchases` végpontjára egy `POST` kéréssel. Sikeres rögzítés után `alert` üzenetet jelenít meg, üríti az űrlapot és újratölti a beszerzések listáját.
    *   **`displayPurchases(purchases)`:** Dinamikusan generál egy HTML táblázatot a beszerzések listájából.

---

Ez a dokumentáció átfogó képet ad a frontend működéséről. Remélem, hasznosnak találja!
