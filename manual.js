/* ============================================================
   Depot Catalog - manual.js
   ------------------------------------------------------------
   This file contains the text of the in-app user manual
   (the ? button / the ? key).

   HOW TO EDIT THE MANUAL
   ----------------------
   1. Each language is ONE block between { and }, looking like:

        { code: "en", label: "English", sections: [ ... ] }

      - code     : short language code, must match translations.js
      - label    : language name (informational; the UI uses translations.js)
      - sections : the manual pages, in the order they are listed

   2. A section looks like this:

        { id: "search", title: "Searching", blocks: [ ... ] }

      - id     : short stable name. Keep it identical in every language,
                 because other code opens sections by id ("shortcuts").
      - title  : the name shown in the manual's contents list
      - blocks : the content, top to bottom

   3. The available blocks are:

        { type: "p",       text: "A paragraph." }
        { type: "note",    text: "A quieter hint." }
        { type: "warning", text: "An important caution." }
        { type: "steps",   items: ["First", "Second"] }   // numbered
        { type: "list",    items: ["One", "Two"] }        // bulleted
        { type: "shortcuts" }                             // keyboard cheat sheet
        { type: "changelog" }                             // dated "What's new" list
        { type: "table",   head: ["A", "B"], rows: [["1", "2"]] }

   4. {app} is replaced automatically with the app name in the
      current language. Keep the braces.

   IMPORTANT
   ---------
   - English must stay first and must keep a section with id "quickStart";
     it is the fallback when a language is missing.
   - This file must stay valid JavaScript. If it is missing or broken, the
     app keeps working normally but the ? button is disabled and says so.
   - Use straight double quotes only for the JavaScript strings themselves.
     Inside the text, typographic quotes (“ ”) are the safe choice.
   ============================================================ */

window.DEPOT_MANUAL = [

  /* ------------------ ENGLISH ------------------ */
  {
    code: "en",
    label: "English",
    sections: [
      {
        id: "quickStart",
        title: "Quick start",
        blocks: [
          { type: "p", text: "{app} keeps your whole stock catalog in this browser. Nothing is sent to a server and the app works offline." },
          { type: "steps", items: [
            "Pick a depot from the name menu in the header, or add a new one from the same menu.",
            "Type in the search box to filter the list by product name, location or category.",
            "Use “Add/Import Product” to add items, or “Import from CSV” to bring in a file.",
            "Click a column header to sort, and use the controls below the list to change page or page size.",
            "Press ? at any time to come back to the Shortcuts section of this manual."
          ]},
          { type: "note", text: "Changes save themselves unless you turn auto-save off in Settings." }
        ]
      },
      {
        id: "search",
        title: "Searching",
        blocks: [
          { type: "p", text: "The search box filters the active depot while you type. Matching is case-insensitive and looks at the product name, the location and the category." },
          { type: "list", items: [
            "The count under the list always shows how many items match.",
            "Changing the search returns to page 1 and clears any selected rows.",
            "The × button clears the search and puts the cursor back in the search box."
          ]},
          { type: "note", text: "Search only looks at the active depot. Switch depots to search another catalog." }
        ]
      },
      {
        id: "addProduct",
        title: "Adding products",
        blocks: [
          { type: "p", text: "“Add/Import Product” opens the add form. Every product has a name, a location, a category and an amount." },
          { type: "p", text: "Each product also records when it was added and when it was last changed. Both appear as hideable columns in the list." },
          { type: "steps", items: [
            "Type the product name. Products that already exist in this depot appear underneath as you type.",
            "Press Enter to move from Product name to Location, then to Category, then to Amount.",
            "Choose a category from the dropdown, or pick “Add new category” to create one.",
            "Press Enter in the Amount field, or click Add, to save the product."
          ]},
          { type: "list", items: [
            "An empty product name blocks saving.",
            "A name that already exists at the same location is blocked as a duplicate.",
            "A name that exists at a different location asks for confirmation first.",
            "An empty location asks whether to continue anyway.",
            "The first letter of a typed name or location is capitalized for you."
          ]},
          { type: "note", text: "An empty category is allowed and is shown as “-” in the list. A new category becomes a normal option once an item is saved with it." }
        ]
      },
      {
        id: "editDelete",
        title: "Editing and removing",
        blocks: [
          { type: "p", text: "Every row has an edit button and a remove button on the right." },
          { type: "steps", items: [
            "Click the pencil to turn the row into input fields.",
            "Press Enter to move to the next field; Enter in the Amount field saves the changes.",
            "Press Escape to cancel and restore the row."
          ]},
          { type: "list", items: [
            "Only one row can be edited at a time, and a row being edited cannot be selected with its checkbox.",
            "Removing a row asks for confirmation first, and it cannot be undone.",
            "Settings → Recover can bring back an earlier snapshot if something was removed by mistake."
          ]}
        ]
      },
      {
        id: "bulk",
        title: "Selecting and editing many items",
        blocks: [
          { type: "p", text: "The checkbox at the start of a row selects that item. The checkbox in the list header selects every item on the current page." },
          { type: "list", items: [
            "While items are selected, two buttons appear next to “Export to CSV”: remove selected and edit selected.",
            "The number in brackets is how many items are selected.",
            "Changing the search, the depot or the page clears the selection."
          ]},
          { type: "p", text: "Bulk edit runs in three steps:" },
          { type: "steps", items: [
            "Choose the fields to change. Fields that are not ticked stay untouched.",
            "Review the preview. Items that would end up with the same name and location are merged, and every merge is listed before anything is applied.",
            "Apply the changes and read the final report."
          ]},
          { type: "note", text: "An empty Amount falls back to 1. Choosing an empty category clears the category on the selected items." }
        ]
      },
      {
        id: "sorting",
        title: "Sorting and pages",
        blocks: [
          { type: "p", text: "Click the Product, Location, Category, Date added or Date modified header to cycle through ascending, descending and unsorted. The arrow in the header shows the current state." },
          { type: "list", items: [
            "Sorting never changes your data, it only changes the order on screen.",
            "Sorting is kept while you search and is reset when you switch depots.",
            "Items without a date always stay at the end of the list, in both directions.",
            "Items per page can be 5, 10, 15 or 20, and the choice is remembered on this device.",
            "Changing the page size goes back to page 1."
          ]}
        ]
      },
      {
        id: "depots",
        title: "Depots and icons",
        blocks: [
          { type: "p", text: "A depot is an independent catalog with its own items, its own category list and its own icon. The depot name menu in the header switches between them." },
          { type: "steps", items: [
            "Choose a depot from the menu to make it active. The active depot is remembered across reloads.",
            "Use “+ Add Depot” in the same menu to create a depot, and the edit and remove buttons in that menu to change or drop one.",
            "Click the icon next to the depot name to pick from 20 emoji.",
            "In the icon picker, click a tile to select it, then Save to apply it or Cancel / Escape to discard the change."
          ]},
          { type: "note", text: "Removing a depot removes all of its items. Removing the last depot creates a fresh, empty default depot. The 📦 tile removes the custom icon, so the default package icon applies again." }
        ]
      },
      {
        id: "csv",
        title: "CSV export and import",
        blocks: [
          { type: "p", text: "CSV is the transfer format: use it to move a depot to another device or to open the list in a spreadsheet." },
          { type: "list", items: [
            "“Export to CSV” saves the active depot only, as depotCatalog_<depot>_D<date>_T<time>.csv.",
            "The file is UTF-8 and uses the header Name,Location,Category,Amount,DateAdded,DateModified.",
            "If the depot has a custom icon, an extra “# depotIcon:” line is written above the header.",
            "“Import from CSV” adds the rows of the file to the active depot; existing items stay as they are."
          ]},
          { type: "p", text: "Import rules:" },
          { type: "table", head: ["Column", "Header required", "Notes"], rows: [
            ["Name", "Yes", "A row without a name is skipped."],
            ["Location", "Yes", "The value may be empty; those rows are reported after import."],
            ["Category", "Yes", "The value may be empty."],
            ["Amount", "Yes", "A missing or invalid value becomes 1 and is reported."],
            ["DateAdded", "No", "Optional; added last, before DateModified. An empty or invalid value leaves the date unknown."],
            ["DateModified", "No", "Optional; the last column. When only DateAdded is given, it is copied from DateAdded."]
          ]},
          { type: "list", items: [
            "The four base columns must appear in exactly that order; DateAdded and DateModified may follow them. The old Name,Location,Amount,Category order is rejected.",
            "A four-column file still imports; its items keep unknown dates until they are edited.",
            "A row whose name and location already exist is a duplicate and is skipped.",
            "Category never takes part in duplicate detection."
          ]},
          { type: "note", text: "Import always shows a summary of what will happen before anything changes." }
        ]
      },
      {
        id: "saving",
        title: "Saving, snapshots and recovery",
        blocks: [
          { type: "p", text: "Catalog data is stored in this browser. Auto-save is on by default: normal changes are written immediately and a snapshot is added to the backup history." },
          { type: "list", items: [
            "The backup history keeps the 5 most recent snapshots.",
            "Turning auto-save off asks for confirmation. While it is off, changes stay in memory, the header shows “Changes not saved.” and a Save now button appears next to it.",
            "If you close or reload the page while auto-save is off and changes are pending, the browser warns you first.",
            "Turning auto-save back on saves the pending changes immediately."
          ]},
          { type: "p", text: "Settings → Recover lists the snapshots that can be restored, newest first, with their time, item count and depot count." },
          { type: "steps", items: [
            "Open Settings (⚙️) and choose Recover.",
            "Pick a snapshot and confirm the restore.",
            "The current catalog is saved as a new snapshot first, and is then replaced by the chosen one."
          ]},
          { type: "note", text: "An invalid snapshot, or a save that fails, leaves the current catalog exactly as it was. Language, theme, font size, icon size and page size are not part of a snapshot, so they are kept." },
          { type: "warning", text: "“Clear backup history” deletes the snapshots without touching the catalog. “Clear all data” removes the catalog, the depot icons and the snapshots." }
        ]
      },
      {
        id: "settings",
        title: "Settings",
        blocks: [
          { type: "p", text: "The ⚙️ button opens the settings dialog. Every change applies immediately and is remembered on this device." },
          { type: "list", items: [
            "Language: English or Turkish.",
            "Font size: Small, Normal, Large or Extra Large.",
            "Icon size: the same four steps, applied to the row action buttons, the toolbar arrows, the pagination arrows and the theme and settings icons.",
            "Auto-save: on or off.",
            "Recover, Clear backup history and Clear all data."
          ]},
          { type: "p", text: "Reset to defaults asks for confirmation, saves pending changes first, returns to the language of your device, sets both sizes back to Normal and turns auto-save on." },
          { type: "note", text: "The theme toggle (☀️ / 🌙) sits left of the settings button. The light or dark theme follows your operating system until you pick one yourself." }
        ]
      },
      {
        id: "shortcuts",
        title: "Keyboard shortcuts",
        blocks: [
          { type: "p", text: "Every keyboard shortcut the app supports:" },
          { type: "shortcuts" }
        ]
      },
      {
        id: "whatsNew",
        title: "What's new",
        blocks: [
          { type: "changelog" }
        ]
      },
      {
        id: "about",
        title: "About",
        blocks: [
          { type: "p", text: "{app} is a static web app: plain HTML, CSS and JavaScript with no build step, no server and no external libraries." },
          { type: "list", items: [
            "All data stays in this browser. Nothing is sent anywhere.",
            "Data belongs to the address the app was opened from, so a local copy and a hosted copy keep separate catalogs. Use CSV to move data between them.",
            "The manual text lives in manual.js and every visible label lives in translations.js. Both can be edited in a plain text editor.",
            "The footer links to the project on GitHub."
          ]},
          { type: "note", text: "This manual describes how the app behaves today. If an application file is missing, the app shows a message instead of running with a broken page." }
        ]
      }
    ]
  },

  /* ------------------ TÜRKÇE ------------------ */
  {
    code: "tr",
    label: "Türkçe",
    sections: [
      {
        id: "quickStart",
        title: "Hızlı başlangıç",
        blocks: [
          { type: "p", text: "{app}, tüm stok kataloğunuzu bu tarayıcıda tutar. Hiçbir veri sunucuya gönderilmez ve uygulama çevrimdışı çalışır." },
          { type: "steps", items: [
            "Başlıktaki ad menüsünden bir depo seçin veya aynı menüden yeni bir depo ekleyin.",
            "Listeyi ürün adı, konum veya kategoriye göre süzmek için arama kutusuna yazın.",
            "Kayıt eklemek için “Ürün Ekle/İçe Aktar”ı, dosyadan aktarmak için “CSV'den İçe Aktar”ı kullanın.",
            "Sıralamak için bir sütun başlığına tıklayın; sayfayı veya sayfa boyutunu değiştirmek için listenin altındaki kontrolleri kullanın.",
            "Kılavuzun Kısayollar bölümüne geri dönmek için istediğiniz an ? tuşuna basın."
          ]},
          { type: "note", text: "Ayarlar'dan otomatik kaydetmeyi kapatmadığınız sürece değişiklikler kendiliğinden kaydedilir." }
        ]
      },
      {
        id: "search",
        title: "Arama",
        blocks: [
          { type: "p", text: "Arama kutusu, yazdıkça etkin depoyu süzer. Eşleşme büyük/küçük harfe duyarlı değildir ve ürün adı, konum ile kategori alanlarına bakar." },
          { type: "list", items: [
            "Listenin altındaki sayaç her zaman kaç kaydın eşleştiğini gösterir.",
            "Arama değiştiğinde liste 1. sayfaya döner ve seçili satırlar temizlenir.",
            "× düğmesi aramayı temizler ve imleci arama kutusuna geri getirir."
          ]},
          { type: "note", text: "Arama yalnızca etkin depoya bakar. Başka bir kataloğu aramak için depoyu değiştirin." }
        ]
      },
      {
        id: "addProduct",
        title: "Ürün ekleme",
        blocks: [
          { type: "p", text: "“Ürün Ekle/İçe Aktar” ekleme formunu açar. Her ürünün bir adı, konumu, kategorisi ve adedi vardır." },
          { type: "p", text: "Her ürün ayrıca ne zaman eklendiğini ve en son ne zaman değiştirildiğini kaydeder. İkisi de listede gizlenebilir sütunlar olarak görünür." },
          { type: "steps", items: [
            "Ürün adını yazın. Bu depoda zaten bulunan ürünler yazarken altında görünür.",
            "Ürün adı alanından Konum'a, sonra Kategori'ye, sonra Adet'e geçmek için Enter'a basın.",
            "Açılır listeden bir kategori seçin veya yeni bir kategori oluşturmak için “Yeni kategori ekle”yi seçin.",
            "Ürünü kaydetmek için Adet alanında Enter'a basın veya Ekle'ye tıklayın."
          ]},
          { type: "list", items: [
            "Ürün adı boşsa kayıt engellenir.",
            "Aynı ad aynı konumda zaten varsa yinelenen kayıt olarak engellenir.",
            "Aynı ad farklı bir konumda varsa önce onay istenir.",
            "Konum boşsa yine de devam edilip edilmeyeceği sorulur.",
            "Yazılan ad ve konumun ilk harfi otomatik olarak büyütülür."
          ]},
          { type: "note", text: "Boş kategoriye izin verilir ve listede “-” olarak gösterilir. Yeni bir kategori, onunla bir kayıt kaydedildikten sonra normal bir seçenek olur." }
        ]
      },
      {
        id: "editDelete",
        title: "Düzenleme ve kaldırma",
        blocks: [
          { type: "p", text: "Her satırın sağında bir düzenleme ve bir kaldırma düğmesi vardır." },
          { type: "steps", items: [
            "Satırı giriş alanlarına çevirmek için kalem simgesine tıklayın.",
            "Sonraki alana geçmek için Enter'a basın; Adet alanında Enter değişiklikleri kaydeder.",
            "Vazgeçmek ve satırı eski hâline döndürmek için Esc'ye basın."
          ]},
          { type: "list", items: [
            "Aynı anda yalnızca bir satır düzenlenebilir ve düzenlenen satır onay kutusuyla seçilemez.",
            "Kaldırma önce onay ister ve geri alınamaz.",
            "Yanlışlıkla bir şey kaldırıldıysa Ayarlar → Kurtar önceki bir anlık görüntüyü geri getirebilir."
          ]}
        ]
      },
      {
        id: "bulk",
        title: "Çoklu seçim ve toplu düzenleme",
        blocks: [
          { type: "p", text: "Bir satırın başındaki onay kutusu o kaydı seçer. Liste başlığındaki onay kutusu geçerli sayfadaki tüm kayıtları seçer." },
          { type: "list", items: [
            "Kayıt seçiliyken “CSV'ye Aktar”ın yanında iki düğme görünür: seçilenleri kaldır ve seçilenleri düzenle.",
            "Parantez içindeki sayı kaç kaydın seçili olduğunu gösterir.",
            "Arama, depo veya sayfa değiştiğinde seçim temizlenir."
          ]},
          { type: "p", text: "Toplu düzenleme üç adımda çalışır:" },
          { type: "steps", items: [
            "Değiştirilecek alanları seçin. İşaretlenmeyen alanlar olduğu gibi kalır.",
            "Önizlemeyi inceleyin. Aynı ad ve konuma gelecek kayıtlar birleştirilir ve her birleştirme uygulanmadan önce listelenir.",
            "Değişiklikleri uygulayın ve son raporu okuyun."
          ]},
          { type: "note", text: "Boş Adet 1 olarak kabul edilir. Boş kategori seçmek, seçili kayıtların kategorisini temizler." }
        ]
      },
      {
        id: "sorting",
        title: "Sıralama ve sayfalar",
        blocks: [
          { type: "p", text: "Artan, azalan ve sıralanmamış durumlar arasında geçiş yapmak için Ürün, Konum, Kategori, Eklenme tarihi veya Değiştirilme tarihi başlığına tıklayın. Başlıktaki ok geçerli durumu gösterir." },
          { type: "list", items: [
            "Sıralama verilerinizi değiştirmez, yalnızca ekrandaki sırayı değiştirir.",
            "Sıralama arama sırasında korunur ve depo değiştiğinde sıfırlanır.",
            "Tarihi olmayan kayıtlar, her iki yönde de listenin sonunda kalır.",
            "Sayfa başına öğe 5, 10, 15 veya 20 olabilir ve seçim bu cihazda hatırlanır.",
            "Sayfa boyutu değiştiğinde 1. sayfaya dönülür."
          ]}
        ]
      },
      {
        id: "depots",
        title: "Depolar ve simgeler",
        blocks: [
          { type: "p", text: "Bir depo; kendi kayıtları, kendi kategori listesi ve kendi simgesi olan bağımsız bir katalogdur. Başlıktaki depo adı menüsü bunlar arasında geçiş yapar." },
          { type: "steps", items: [
            "Etkinleştirmek için menüden bir depo seçin. Etkin depo, sayfa yenilendiğinde de korunur.",
            "Aynı menüdeki “+ Depo Ekle” ile yeni depo oluşturun; menüdeki düzenleme ve kaldırma düğmeleriyle var olanları değiştirin veya kaldırın.",
            "20 emoji arasından seçim yapmak için depo adının yanındaki simgeye tıklayın.",
            "Simge seçicide bir kutucuğa tıklayarak seçin, uygulamak için Kaydet'e, vazgeçmek için İptal / Esc'ye basın."
          ]},
          { type: "note", text: "Bir depoyu kaldırmak içindeki tüm kayıtları da kaldırır. Son depo kaldırılırsa yeni ve boş bir varsayılan depo oluşturulur. 📦 kutucuğu özel simgeyi kaldırır ve varsayılan paket simgesi yeniden geçerli olur." }
        ]
      },
      {
        id: "csv",
        title: "CSV dışa ve içe aktarma",
        blocks: [
          { type: "p", text: "CSV aktarım biçimidir: bir depoyu başka bir cihaza taşımak veya listeyi bir hesap tablosunda açmak için kullanın." },
          { type: "list", items: [
            "“CSV'ye Aktar” yalnızca etkin depoyu depotCatalog_<depo>_D<tarih>_T<saat>.csv olarak kaydeder.",
            "Dosya UTF-8 kodlamasıyla Name,Location,Category,Amount,DateAdded,DateModified başlığını kullanır.",
            "Deponun özel bir simgesi varsa başlığın üstüne ek bir “# depotIcon:” satırı yazılır.",
            "“CSV'den İçe Aktar” dosyadaki satırları etkin depoya ekler; var olan kayıtlar olduğu gibi kalır."
          ]},
          { type: "p", text: "İçe aktarma kuralları:" },
          { type: "table", head: ["Sütun", "Başlık gerekli", "Notlar"], rows: [
            ["Name", "Evet", "Ürün adı olmayan satır atlanır."],
            ["Location", "Evet", "Değer boş olabilir; bu satırlar aktarım sonrasında bildirilir."],
            ["Category", "Evet", "Değer boş olabilir."],
            ["Amount", "Evet", "Eksik veya geçersiz değer 1 olur ve bildirilir."],
            ["DateAdded", "Hayır", "İsteğe bağlı; sona eklenir, DateModified'dan önce gelir. Boş veya geçersiz değer tarihi belirsiz bırakır."],
            ["DateModified", "Hayır", "İsteğe bağlı; son sütundur. Yalnızca DateAdded verilmişse ondan kopyalanır."]
          ]},
          { type: "list", items: [
            "Dört temel sütun tam olarak bu sırayla bulunmalıdır; DateAdded ve DateModified bunları izleyebilir. Eski Name,Location,Amount,Category sırası reddedilir.",
            "Dört sütunlu bir dosya yine de içe aktarılır; kayıtları düzenlenene kadar tarihleri belirsiz kalır.",
            "Adı ve konumu zaten var olan bir satır yinelenen sayılır ve atlanır.",
            "Kategori, yinelenen kayıt denetimine hiçbir zaman katılmaz."
          ]},
          { type: "note", text: "İçe aktarma, herhangi bir değişiklik yapılmadan önce her zaman ne olacağını özetler." }
        ]
      },
      {
        id: "saving",
        title: "Kaydetme, anlık görüntüler ve kurtarma",
        blocks: [
          { type: "p", text: "Katalog verileri bu tarayıcıda saklanır. Otomatik kaydetme varsayılan olarak açıktır: normal değişiklikler hemen yazılır ve yedek geçmişine bir anlık görüntü eklenir." },
          { type: "list", items: [
            "Yedek geçmişi en son 5 anlık görüntüyü tutar.",
            "Otomatik kaydetmeyi kapatmak onay ister. Kapalıyken değişiklikler bellekte kalır, başlıkta “Değişiklikler kaydedilmedi.” görünür ve yanında “Şimdi kaydet” düğmesi çıkar.",
            "Otomatik kaydetme kapalıyken bekleyen değişiklikler varken sayfayı kapatır veya yenilerseniz tarayıcı önce sizi uyarır.",
            "Otomatik kaydetme yeniden açıldığında bekleyen değişiklikler hemen kaydedilir."
          ]},
          { type: "p", text: "Ayarlar → Kurtar, geri yüklenebilecek anlık görüntüleri en yeniden eskiye doğru zamanları, kayıt ve depo sayılarıyla listeler." },
          { type: "steps", items: [
            "Ayarlar'ı (⚙️) açın ve Kurtar'ı seçin.",
            "Bir anlık görüntü seçin ve geri yüklemeyi onaylayın.",
            "Önce mevcut katalog yeni bir anlık görüntü olarak kaydedilir, ardından seçilen görüntüyle değiştirilir."
          ]},
          { type: "note", text: "Geçersiz bir anlık görüntü veya başarısız bir kayıt mevcut kataloğu olduğu gibi bırakır. Dil, tema, yazı boyutu, simge boyutu ve sayfa boyutu anlık görüntünün parçası değildir, bu yüzden korunur." },
          { type: "warning", text: "“Yedek geçmişini temizle” kataloğa dokunmadan anlık görüntüleri siler. “Tüm verileri sil” ise kataloğu, depo simgelerini ve anlık görüntüleri kaldırır." }
        ]
      },
      {
        id: "settings",
        title: "Ayarlar",
        blocks: [
          { type: "p", text: "⚙️ düğmesi ayarlar penceresini açar. Her değişiklik hemen uygulanır ve bu cihazda hatırlanır." },
          { type: "list", items: [
            "Dil: İngilizce veya Türkçe.",
            "Yazı boyutu: Küçük, Normal, Büyük veya Çok Büyük.",
            "Simge boyutu: satır işlem düğmelerine, araç çubuğu oklarına, sayfalama oklarına ve tema ile ayarlar simgelerine uygulanan aynı dört adım.",
            "Otomatik kaydet: açık veya kapalı.",
            "Kurtar, Yedek geçmişini temizle ve Tüm verileri sil."
          ]},
          { type: "p", text: "Varsayılanlara sıfırla onay ister, bekleyen değişiklikleri önce kaydeder, cihazınızın diline geri döner, iki boyutu da Normal'e alır ve otomatik kaydetmeyi açar." },
          { type: "note", text: "Tema düğmesi (☀️ / 🌙) ayarlar düğmesinin solundadır. Siz kendiniz seçmedikçe aydınlık veya koyu tema işletim sisteminizin ayarını izler." }
        ]
      },
      {
        id: "shortcuts",
        title: "Klavye kısayolları",
        blocks: [
          { type: "p", text: "Uygulamanın desteklediği tüm klavye kısayolları:" },
          { type: "shortcuts" }
        ]
      },
      {
        id: "whatsNew",
        title: "Yenilikler",
        blocks: [
          { type: "changelog" }
        ]
      },
      {
        id: "about",
        title: "Hakkında",
        blocks: [
          { type: "p", text: "{app}; derleme adımı, sunucu ve harici kütüphane gerektirmeyen, düz HTML, CSS ve JavaScript ile yazılmış statik bir web uygulamasıdır." },
          { type: "list", items: [
            "Tüm veriler bu tarayıcıda kalır. Hiçbir yere gönderilmez.",
            "Veriler uygulamanın açıldığı adrese bağlıdır; bu yüzden yerel bir kopya ile barındırılan kopya ayrı kataloglar tutar. Aralarında veri taşımak için CSV kullanın.",
            "Kılavuz metni manual.js dosyasında, görünen tüm etiketler translations.js dosyasındadır. İkisi de düz bir metin düzenleyiciyle düzenlenebilir.",
            "Altbilgi, projenin GitHub bağlantısını içerir."
          ]},
          { type: "note", text: "Bu kılavuz uygulamanın bugünkü davranışını anlatır. Bir uygulama dosyası eksikse uygulama, bozuk bir sayfa yerine bir uyarı iletisi gösterir." }
        ]
      }
    ]
  }

];
