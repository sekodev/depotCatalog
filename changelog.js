/* ============================================================
   Depot Catalog - changelog.js
   ------------------------------------------------------------
   This file contains the dated changelog shown in two places:
     - the "Since your last visit" popup on app start, and
     - the "What's new" section of the in-app manual.

   HOW TO ADD AN ENTRY
   -------------------
   1. Add ONE block between { and }, newest date first is not
      required — entries are always sorted by date automatically:

        { date: "2026-12-25T14:30:00Z", en: "English text.", tr: "Türkçe metin." }

      - date : ISO date or date+time. Use the UTC suffix (Z).
               The popup shows it in the reader's local date format.
      - en   : English text. REQUIRED. An entry without it is ignored.
      - tr   : Turkish text. Optional — when it is missing or empty,
               the English text is shown to Turkish readers too.

   2. A reader sees an entry in the popup only when its date is newer
      than the last visit they acknowledged on this device. The manual
      always lists every valid entry.

   3. Keep it plain text. No HTML, no markdown, no version numbers.

   IMPORTANT
   ---------
   - This file must stay valid JavaScript. If it is missing or broken,
     the app keeps working normally: the popup never opens and the
     "What's new" section shows the normal empty-section note.
   - Use straight double quotes only for the JavaScript strings
     themselves. Inside the text, typographic quotes (“ ”) are safe.
   ============================================================ */

window.DEPOT_CHANGELOG = [

  /* ------------------ 2026-12-25 ------------------ */
  {
    date: "2026-12-25T14:30:00Z",
    en: "Foldable device support: the mobile breakpoint moved to 700px so unfolded foldables get the desktop layout, and the orientation hint now dismisses itself when a device unfolds or rotates.",
    tr: "Katlanabilir cihaz desteği: mobil eşik 700px'e taşındı; açılan katlanabilir cihazlar masaüstü düzenini kullanıyor ve ekran yönü ipucu cihaz açıldığında veya döndüğünde kendiliğinden kapanıyor."
  },

  /* ------------------ 2026-12-18 ------------------ */
  {
    date: "2026-12-18T10:00:00Z",
    en: "Column visibility: the new Columns button hides or shows Location, Category and Amount per depot; the Product name column always stays visible.",
    tr: "Sütun görünürlüğü: yeni Sütunlar düğmesi Konum, Kategori ve Adet sütunlarını depo başına gösterir veya gizler; Ürün adı sütunu her zaman görünür kalır."
  },

  /* ------------------ 2026-12-12 ------------------ */
  {
    date: "2026-12-12T09:00:00Z",
    en: "Orientation hint: phones show a tap-to-dismiss hint on first load, once per browser session, asking you to rotate or expand the device for the other layout.",
    tr: "Ekran yönü ipucu: telefonlar ilk açılışta, tarayıcı oturumu başına bir kez, diğer düzeni görmek için cihazı döndürmenizi veya genişletmenizi isteyen, dokunarak kapatılabilen bir ipucu gösteriyor."
  }

];
