
# InfoPoint RFID Kiosk

System wyświetlania informacji dla pracowników zintegrowany z czytnikami RFID.

## Szybka instalacja przez Portainer

Jeśli masz zainstalowany Portainer, możesz uruchomić cały system w kilka minut:

1.  W Portainer przejdź do sekcji **Stacks** -> **Add stack**.
2.  Wybierz metodę **Repository**.
3.  Wklej adres swojego repozytorium GitHub.
4.  W polu **Compose path** upewnij się, że wpisane jest `docker-compose.yml`.
5.  Kliknij **Deploy the stack**.

### Po instalacji:

*   **Aplikacja**: Dostępna pod `http://TWOJE_IP:8081`
*   **Node-RED**: Dostępny pod `http://TWOJE_IP:1880`
*   **Baza MariaDB**: Dostępna pod `http://TWOJE_IP:3306` (użytkownik: `kiosk_user`, hasło: `kiosk_password`)

### Pierwsza konfiguracja:

1.  Otwórz Node-RED i zaimportuj flow (kod JSON znajdziesz w pliku `docs/node_red_flow.json`).
2.  W Node-RED skonfiguruj węzeł MySQL, wpisując jako host: `infopoint_db` (zamiast localhost).
3.  W aplikacji InfoPoint w Panelu Admina ustaw adres API na: `http://TWOJE_IP:1880/api`.

## Rozwój lokalny

```bash
npm install
npm run dev
```

## Struktura bazy danych (MariaDB)

Wymagana tabela `cards`:
```sql
CREATE TABLE cards (
  uid VARCHAR(50) PRIMARY KEY,
  name1 VARCHAR(100),
  name2 VARCHAR(100),
  flag INT DEFAULT 1,
  parent INT DEFAULT -1,
  idx INT
);
```
