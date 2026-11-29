/* =========================
  COMFORT 予約表
========================= */

/* =========================
   Supabase接続
========================= */

const SUPABASE_URL =
  window.APP_CONFIG
    ?.SUPABASE_URL;

const SUPABASE_ANON_KEY =
  window.APP_CONFIG
    ?.SUPABASE_ANON_KEY;

if(
  !SUPABASE_URL ||
  !SUPABASE_ANON_KEY
){
  throw new Error(
    "Supabase設定が読み込めていません。config.jsを確認してください。"
  );
}

const sb =
  window.supabase
    .createClient(
      SUPABASE_URL,
      SUPABASE_ANON_KEY
    );

/* =========================
   基本設定
========================= */

const SLOT_MINUTES = 15;

const START_MINUTES =
  9 * 60 + 30;

/*
  通常メニューの最終受付
  カットは18:00開始まで可能
*/
const LAST_RECEPTION_MINUTES =
  18 * 60;

/*
  カラー・パーマを含む予約の最終受付
*/
const COLOR_PERM_LAST_RECEPTION_MINUTES =
  17 * 60;

/*
  予約表を表示する終了時間
  施術終了が18:00を超えても表示できる
*/
const DISPLAY_END_MINUTES =
  21 * 60 + 30;

const SLOT_COUNT =
  Math.floor(
    (
      DISPLAY_END_MINUTES -
      START_MINUTES
    ) /
    SLOT_MINUTES
  ) + 1;



/* =========================
   スタッフ
========================= */

const STAFFS = [
  {
    id: "kitamura",
    name: "北村 美穂",
    hours: "9:30〜18:00"
  },
  {
    id: "yamazaki",
    name: "山崎 錦子",
    hours: "9:30〜18:00"
  },
  {
    id: "takeuchi",
    name: "竹内 いずみ",
    hours: "予約が入った場合に出勤"
  }
];

/* =========================
   よく使う組み合わせ
========================= */

const COMBINATION_MENUS = [
  {
    id: "cut_color",
    label: "カット＋カラー",
    icon: "✂️🎨",
    minutes: 150,
    includesColor: true
  },
  {
    id: "cut_perm",
    label: "カット＋パーマ",
    icon: "✂️〰️",
    minutes: 150
  },
  {
    id: "cut_color_basic",
    label:
      "カット＋カラー＋ベーシックT",
    icon: "✂️🎨✨",
    minutes: 165,
    includesColor: true
  },
  {
    id: "cut_perm_basic",
    label:
      "カット＋パーマ＋ベーシックT",
    icon: "✂️〰️✨",
    minutes: 165
  },
  {
    id: "color_treatment",
    label: "カラー＋トリートメント",
    icon: "🎨✨",
    minutes: 135,
    includesColor: true
  }
];

/* =========================
   単品・追加メニュー
========================= */

const SINGLE_MENUS = [
  {
    id: "cut",
    label: "カット",
    icon: "✂️",
    minutes: 75
  },
  {
    id: "perm",
    label: "パーマ",
    icon: "〰️",
    minutes: 150
  },
  {
    id: "color",
    label: "カラー",
    icon: "🎨",
    minutes: 105,
    includesColor: true
  },
  {
    id: "spa",
    label: "ヘッドスパ",
    icon: "🌿",
    minutes: 15
  },
  {
    id: "m",
    label: "M",
    icon: "Ⓜ️",
    minutes: 15,
    onlyStaff: "yamazaki"
  },
  {
    id: "basic_treatment",
    label: "ベーシックT",
    icon: "✨",
    minutes: 15
  },
  {
    id: "placenta_treatment",
    label: "プラセンタT",
    icon: "💧",
    minutes: 15,
    disabledStaffs: [
      "takeuchi"
    ]
  },
  {
    id: "tsuyakoi_treatment",
    label: "ツヤ恋T",
    icon: "💎",
    minutes: 75,
    disabledStaffs: [
      "takeuchi"
    ]
  },
  {
    id: "soda",
    label: "炭酸シャンプー",
    icon: "🫧",
    minutes: 15,
    disabledStaffs: [
      "takeuchi"
    ]
  },
    {
    id: "straight",
    label: "縮毛矯正",
    icon: "➖",
    minutes: 195,
    disabledStaffs: [
      "takeuchi"
    ]
  },
  {
    id: "ultrasound_treatment",
    label: "超音波T",
    icon: "➖",
    minutes: 45
  },
  
];

/* =========================
   カラー種類
========================= */

const COLOR_TYPES = [
  {
    id: "gray",
    label: "白髪染め"
  },
  {
    id: "fashion",
    label: "通常カラー"
  },
  {
    id: "herbal",
    label: "香草カラー"
  },
  {
    id: "manicure",
    label: "マニキュア"
  },
  {
    id: "henna",
    label: "ヘナ"
  }
];

const MENU_DISPLAY_ORDER = [
  "cut",
  "color",
  "cut_color",

  "perm",
  "straight",
  "placenta_treatment",

    "tsuyakoi_treatment",
  "ultrasound_treatment",
  "spa",
  "basic_treatment",

  "soda",
  "m",
  "cut_perm",

  "cut_color_basic",
  "cut_perm_basic",
  "color_treatment"
];

/* =========================
   DOM
========================= */

const dateTitle =
  document.getElementById(
    "dateTitle"
  );

const daySummary =
  document.getElementById(
    "daySummary"
  );

const scheduleGrid =
  document.getElementById(
    "scheduleGrid"
  );

const prevDayBtn =
  document.getElementById(
    "prevDayBtn"
  );

const nextDayBtn =
  document.getElementById(
    "nextDayBtn"
  );

const todayBtn =
  document.getElementById(
    "todayBtn"
  );

const newBookingBtn =
  document.getElementById(
    "newBookingBtn"
  );

const bookingModal =
  document.getElementById(
    "bookingModal"
  );

const bookingModalTitle =
  document.getElementById(
    "bookingModalTitle"
  );

const modalCloseBtn =
  document.getElementById(
    "modalCloseBtn"
  );

const modalCancelBtn =
  document.getElementById(
    "modalCancelBtn"
  );

const customerNameInput =
  document.getElementById(
    "customerNameInput"
  );

const customerPhoneInput =
  document.getElementById(
    "customerPhoneInput"
  );

const customerBirthMonthSelect =
  document.getElementById(
    "customerBirthMonthSelect"
  );

const customerCandidateArea =
  document.getElementById(
    "customerCandidateArea"
  );

const customerCandidateMessage =
  document.getElementById(
    "customerCandidateMessage"
  );

const customerCandidateList =
  document.getElementById(
    "customerCandidateList"
  );

const staffSelect =
  document.getElementById(
    "staffSelect"
  );

const startTimeSelect =
  document.getElementById(
    "startTimeSelect"
  );

const endTimeDisplay =
  document.getElementById(
    "endTimeDisplay"
  );

const menuButtons =
  document.getElementById(
    "menuButtons"
  );

const colorOptionsSection =
  document.getElementById(
    "colorOptionsSection"
  );

const colorTypeButtons =
  document.getElementById(
    "colorTypeButtons"
  );

const placentaChoice =
  document.getElementById(
    "placentaChoice"
  );

const sourceSelect =
  document.getElementById(
    "sourceSelect"
  );

const noteInput =
  document.getElementById(
    "noteInput"
  );

const formMessage =
  document.getElementById(
    "formMessage"
  );

const saveBookingBtn =
  document.getElementById(
    "saveBookingBtn"
  );

const cancelBookingBtn =
  document.getElementById(
    "cancelBookingBtn"
  );

const visitedBookingBtn =
  document.getElementById(
    "visitedBookingBtn"
  );

/* =========================
   状態
========================= */

const now = new Date();

let viewDate =
  new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

let bookings = [];

let staffDaysOff = [];

let editingBookingId = null;

let selectedCustomerId = null;

let selectedMenus =
  new Set();

let selectedCustomerType =
  "repeat";

let selectedNomination =
  "nomination";

let selectedColorType = "";

let selectedPlacentaMode =
  "normal";

/* =========================
   共通関数
========================= */

function pad2(number){
  return String(number)
    .padStart(2, "0");
}

function toDateKey(date){
  return (
    `${date.getFullYear()}-` +
    `${pad2(date.getMonth() + 1)}-` +
    `${pad2(date.getDate())}`
  );
}

function minutesToTime(minutes){
  const hour =
    Math.floor(minutes / 60);

  const minute =
    minutes % 60;

  return (
    `${pad2(hour)}:` +
    `${pad2(minute)}`
  );
}

function timeToMinutes(time){
  const [
    hour,
    minute
  ] = time
    .split(":")
    .map(Number);

  return (
    hour * 60 +
    minute
  );
}

function addDays(date, diff){
  const result =
    new Date(date);

  result.setDate(
    result.getDate() + diff
  );

  return result;
}

function formatDateTitle(date){
  const weeks = [
    "日",
    "月",
    "火",
    "水",
    "木",
    "金",
    "土"
  ];

  return (
    `${date.getFullYear()}年` +
    `${date.getMonth() + 1}月` +
    `${date.getDate()}日` +
    `（${weeks[date.getDay()]}）`
  );
}

function createId(){
  if (
    window.crypto &&
    typeof window.crypto.randomUUID
      === "function"
  ){
    return window.crypto.randomUUID();
  }

  return (
    `${Date.now()}-` +
    `${Math.random()
      .toString(16)
      .slice(2)}`
  );
}

function escapeHtml(value){
  return String(value ?? "")
    .replace(
      /[&<>"']/g,
      character => {
        const map = {
          "&":"&amp;",
          "<":"&lt;",
          ">":"&gt;",
          '"':"&quot;",
          "'":"&#039;"
        };

        return map[character];
      }
    );
}

function roundUpToSlot(minutes){
  return (
    Math.ceil(
      minutes / SLOT_MINUTES
    ) * SLOT_MINUTES
  );
}

/* =========================
   Supabase予約データ
========================= */

function normalizeDatabaseTime(
  timeValue
){
  if(!timeValue){
    return "";
  }

  return String(timeValue)
    .slice(0, 5);
}

function databaseRowToBooking(
  row
){
  return {
    id:
      row.id,

    date:
      row.appointment_date,

    staffId:
      row.staff_id,

    customerName:
      row.customer_name,

    customerId:
  row.customer_id || null,

    start:
      normalizeDatabaseTime(
        row.start_time
      ),

    customerPhone:
  row.customer_phone || "",

birthMonth:
  row.birth_month || null,

    end:
      normalizeDatabaseTime(
        row.end_time
      ),

    customerType:
      row.customer_type,

    nomination:
      row.nomination,

    menus:
      row.menu_ids || [],

    menuLabels:
      row.menu_labels || [],

    colorType:
      row.color_type || "",

    placentaMode:
      row.placenta_mode ||
      "normal",

    source:
      row.source || "",

    note:
      row.note || "",

    status:
      row.status ||
      "reserved"
  };
}

function bookingToDatabaseRow(
  booking
){
  return {
    appointment_date:
      booking.date,

    staff_id:
      booking.staffId,

    customer_name:
      booking.customerName,

    customer_id:
  booking.customerId || null,

    start_time:
      booking.start,

    customer_phone:
  booking.customerPhone || null,

birth_month:
  booking.birthMonth || null,

    end_time:
      booking.end,

    customer_type:
      booking.customerType,

    nomination:
      booking.nomination,

    menu_ids:
      booking.menus,

    menu_labels:
      booking.menuLabels,

    color_type:
      booking.colorType || null,

    placenta_mode:
      booking.placentaMode,

    source:
      booking.source || null,

    note:
      booking.note || null,

    status:
      booking.status,

    updated_at:
      new Date().toISOString()
  };
}

async function loadBookingsFromSupabase(){
  const {
    data,
    error
  } =
    await sb
      .from("appointments")
      .select("*")
      .order(
        "appointment_date",
        {
          ascending:true
        }
      )
      .order(
        "start_time",
        {
          ascending:true
        }
      );

  if(error){
    console.error(
      "予約データ読込エラー:",
      error
    );

    throw error;
  }

  bookings =
    (data || [])
      .map(
        databaseRowToBooking
      );
}

async function loadStaffDaysOffFromSupabase(){

  const {
    data,
    error
  } =
    await sb
      .from(
        "staff_days_off"
      )
      .select(
        "id,staff_id,off_date,off_type,note"
      )
      .order(
        "off_date",
        {
          ascending:true
        }
      );

  if(error){
    console.error(
      "スタッフ休日読込エラー:",
      error
    );

    staffDaysOff = [];
    return;
  }

  staffDaysOff =
    data || [];
}

/* =========================
   メニュー取得
========================= */

function getAllMenus(){
  return [
    ...COMBINATION_MENUS,
    ...SINGLE_MENUS
  ];
}

function getMenuById(menuId){
  return getAllMenus()
    .find(
      menu =>
        menu.id === menuId
    );
}

function hasSelectedColorMenu(){
  return [
    ...selectedMenus
  ].some(
    menuId =>
      getMenuById(menuId)
        ?.includesColor
  );
}

function getSelectedMenuLabels(){
  const colorTypeLabel =
    COLOR_TYPES.find(
      color =>
        color.id ===
        selectedColorType
    )?.label || "";

  return [
    ...selectedMenus
  ]
    .map(
      menuId => {
        const menu =
          getMenuById(menuId);

        if(!menu){
          return "";
        }

        const isColorMenu =
          menuId === "color" ||
          menuId === "cut_color" ||
          menuId === "cut_color_basic";

        if(
          isColorMenu &&
          colorTypeLabel
        ){
          if(
            menuId === "cut_color" ||
            menuId === "cut_color_basic"
          ){
            return (
              "カット＋" +
              colorTypeLabel
            );
          }

          return colorTypeLabel;
        }

        return menu.label;
      }
    )
    .filter(Boolean);
}

function getSelectedDuration(){
  let totalMinutes = 0;

  selectedMenus.forEach(
    menuId => {
      const menu =
        getMenuById(menuId);

      totalMinutes +=
        Number(
          menu?.minutes || 0
        );
    }
  );

  return roundUpToSlot(
    totalMinutes
  );
}

/* =========================
   初期選択肢作成
========================= */

function renderStaffOptions(){
  staffSelect.innerHTML =
    STAFFS
      .map(
        staff => (
          `<option value="${staff.id}">` +
          `${staff.name}` +
          `</option>`
        )
      )
      .join("");
}

function renderTimeOptions(){
  const options = [];

  for(
  let minutes = START_MINUTES;
  minutes <= LAST_RECEPTION_MINUTES;
  minutes += SLOT_MINUTES
){
    const time =
      minutesToTime(minutes);

    options.push(
      `<option value="${time}">` +
      `${time}` +
      `</option>`
    );
  }

  startTimeSelect.innerHTML =
    options.join("");
}

function getMenuIconHtml(menu){

  const cutIcon =
    `<img src="icon-cut.png" alt="" class="scheduleMenuImage">`;

  const permIcon =
    `<img src="icon-perm.png" alt="" class="scheduleMenuImage">`;

  const colorIcon =
    `<img src="icon-color.png" alt="" class="scheduleMenuImage">`;

  const spaIcon =
    `<img src="icon-spa.png" alt="" class="scheduleMenuImage">`;

  const treatmentIcon =
    `<img src="icon-treatment.png" alt="" class="scheduleMenuImage">`;

  const straightIcon =
    `<img src="icon-straight.png" alt="" class="scheduleMenuImage">`;


  switch(menu.id){

    case "cut":
      return (
        `<span class="scheduleMenuIconWrap">` +
          `${cutIcon}` +
        `</span>`
      );


    case "color":
      return (
        `<span class="scheduleMenuIconWrap">` +
          `${colorIcon}` +
        `</span>`
      );


    case "perm":
      return (
        `<span class="scheduleMenuIconWrap">` +
          `${permIcon}` +
        `</span>`
      );


    case "spa":
      return (
        `<span class="scheduleMenuIconWrap">` +
          `${spaIcon}` +
        `</span>`
      );


    case "soda":
  return (
    `<span class="scheduleMenuIconWrap">` +
      `${spaIcon}` +
    `</span>`
  );  


    case "basic_treatment":
    case "placenta_treatment":
    case "tsuyakoi_treatment":
      return (
        `<span class="scheduleMenuIconWrap">` +
          `${treatmentIcon}` +
        `</span>`
      );


    case "straight":
    case "ultrasound_treatment":
      return (
        `<span class="scheduleMenuIconWrap">` +
          `${straightIcon}` +
        `</span>`
      );


    case "cut_color":
      return (
        `<span class="scheduleMenuIconGroup">` +
          `${cutIcon}` +
          `${colorIcon}` +
        `</span>`
      );


    case "cut_color_basic":
      return (
        `<span class="scheduleMenuIconGroup">` +
          `${cutIcon}` +
          `${colorIcon}` +
          `${treatmentIcon}` +
        `</span>`
      );


    case "cut_perm":
      return (
        `<span class="scheduleMenuIconGroup">` +
          `${cutIcon}` +
          `${permIcon}` +
        `</span>`
      );


    case "cut_perm_basic":
      return (
        `<span class="scheduleMenuIconGroup">` +
          `${cutIcon}` +
          `${permIcon}` +
          `${treatmentIcon}` +
        `</span>`
      );


      case "color_treatment":
  return (
    `<span class="scheduleMenuIconGroup">` +
      `${colorIcon}` +
      `${treatmentIcon}` +
    `</span>`
  );


    default:
      return "";
  }
}

function createMenuButtonHtml(menu){
  const iconHtml =
    getMenuIconHtml(menu);

  const hasIcon =
    iconHtml !== "";

  return (
    `<button ` +
    `type="button" ` +
    `class="scheduleMenuBtn ${hasIcon ? "scheduleMenuBtnWithIcon" : "scheduleMenuBtnTextOnly"}" ` +
    `data-menu-id="${menu.id}">` +

      `${iconHtml}` +

      `<span class="scheduleMenuLabelWrap">` +
        `<span class="scheduleMenuLabel">` +
          `${menu.label}` +
        `</span>` +

        `<span class="scheduleMenuMinutes">` +
          `${menu.minutes}分` +
        `</span>` +
      `</span>` +

    `</button>`
  );
}

function renderMenuButtons(){
  const orderedMenus =
    MENU_DISPLAY_ORDER
      .map(
        menuId =>
          getMenuById(menuId)
      )
      .filter(Boolean);

  menuButtons.innerHTML =
    orderedMenus
      .map(
        createMenuButtonHtml
      )
      .join("");
}

function renderColorTypeButtons(){
  colorTypeButtons.innerHTML =
    COLOR_TYPES
      .map(
        color => (
          `<button ` +
          `type="button" ` +
          `class="scheduleMenuBtn" ` +
          `data-color-type="${color.id}">` +
            `<span>${color.label}</span>` +
          `</button>`
        )
      )
      .join("");
}

/* =========================
   定休日判定
========================= */

function isScheduleClosedDay(
  date
){
  const dayOfWeek =
    date.getDay();

  /*
    毎週月曜日
  */
  if(dayOfWeek === 1){
    return true;
  }

  /*
    第1・第3月曜日の翌日の火曜日
  */
  if(dayOfWeek === 2){

    const previousDay =
      new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate() - 1
      );

    const previousDayWeekNumber =
      Math.ceil(
        previousDay.getDate() / 7
      );

    if(
      previousDay.getDay() === 1 &&
      (
        previousDayWeekNumber === 1 ||
        previousDayWeekNumber === 3
      )
    ){
      return true;
    }
  }

  return false;
}

/* =========================
   予約表表示
========================= */

function renderSchedule(){
  dateTitle.textContent =
    formatDateTitle(viewDate);

  const currentDateKey =
    toDateKey(viewDate);

const isClosedDay =
  isScheduleClosedDay(
    viewDate
  );
  
  const currentBookings =
    bookings.filter(
      booking =>
        booking.date ===
          currentDateKey &&
        booking.status !==
          "cancelled"
    );

  daySummary.textContent =
  isClosedDay
    ? "定休日"
    : `予約 ${currentBookings.length}件`;

  scheduleGrid.innerHTML = "";

  scheduleGrid.classList.toggle(
  "scheduleGridClosedDay",
  isClosedDay
);

  const cornerCell =
    document.createElement("div");

  cornerCell.className =
    "scheduleCornerCell";

  cornerCell.textContent =
    "スタッフ";

  scheduleGrid.appendChild(
    cornerCell
  );

  for(
    let slotIndex = 0;
    slotIndex < SLOT_COUNT;
    slotIndex++
  ){
    const minutes =
      START_MINUTES +
      slotIndex * SLOT_MINUTES;

    const timeCell =
      document.createElement("div");

    timeCell.className =
      "scheduleTimeCell";

    if(minutes % 60 === 0){
      timeCell.classList.add(
        "scheduleTimeCellMajor"
      );
    }

    if(minutes % 30 === 0){
      timeCell.textContent =
        minutesToTime(minutes);
    }

    scheduleGrid.appendChild(
      timeCell
    );
  }

    STAFFS.forEach(
    staff => {
      renderStaffRow(
        staff,
        currentBookings,
        isClosedDay
      );
    }
  );

  renderTodayCustomers(
    currentDateKey,
    currentBookings
  );
}

/* =========================
   その日のお客様情報
========================= */

async function renderTodayCustomers(
  dateKey,
  currentBookings
){

  const title =
    document.getElementById(
      "todayCustomersTitle"
    );

  const count =
    document.getElementById(
      "todayCustomersCount"
    );

  const list =
    document.getElementById(
      "todayCustomersList"
    );

  if(
    !title ||
    !count ||
    !list
  ){
    return;
  }

  const todayKey =
    toDateKey(
      new Date()
    );

  title.textContent =
    dateKey === todayKey
      ? "本日のお客様"
      : "この日のお客様";

  count.textContent =
    `${currentBookings.length}名`;

  list.innerHTML = "";

  if(
    currentBookings.length === 0
  ){

    const empty =
      document.createElement("div");

    empty.className =
      "todayCustomersEmpty";

    empty.textContent =
      "この日のお客様情報はありません";

    list.appendChild(
      empty
    );

    return;
  }


  /* =========================
     顧客IDを集める
  ========================= */

  const customerIds =
    [
      ...new Set(
        currentBookings
          .map(
            booking =>
              booking.customerId
          )
          .filter(Boolean)
      )
    ];


  /* =========================
     顧客マスター取得
  ========================= */

  let customerMap =
    new Map();

  if(
    customerIds.length > 0
  ){

    const {
      data,
      error
    } =
      await sb
        .from("customers")
        .select(
          [
            "id",
            "name",
            "phone",
            "birth_month",
            "last_visit_date",
            "visit_count",
            "primary_staff_id",
            "note"
          ].join(",")
        )
        .in(
          "id",
          customerIds
        );

    if(error){

      console.error(
        "本日のお客様情報読込エラー:",
        error
      );

    }else{

      customerMap =
        new Map(
          (data || []).map(
            customer => [
              customer.id,
              customer
            ]
          )
        );

    }

  }

　  /* =========================
     前回来店日を取得
  ========================= */

  const previousVisitMap =
    new Map();

  if(
    customerIds.length > 0
  ){

    const {
      data: previousVisits,
      error: previousVisitError
    } =
      await sb
        .from("appointments")
        .select(
          "customer_id, appointment_date"
        )
        .in(
          "customer_id",
          customerIds
        )
        .eq(
          "status",
          "visited"
        )
        .lt(
          "appointment_date",
          dateKey
        )
        .order(
          "appointment_date",
          {
            ascending:false
          }
        );

    if(previousVisitError){

      console.error(
        "前回来店日読込エラー:",
        previousVisitError
      );

    }else{

      (previousVisits || [])
        .forEach(
          visit => {

            if(
              visit.customer_id &&
              !previousVisitMap.has(
                visit.customer_id
              )
            ){
              previousVisitMap.set(
                visit.customer_id,
                visit.appointment_date
              );
            }

          }
        );

    }

  }
  
  /* =========================
     スタッフ名
  ========================= */

  const staffName =
    staffId => {

      if(
        staffId ===
        "kitamura"
      ){
        return "北村";
      }

      if(
        staffId ===
        "yamazaki"
      ){
        return "山崎";
      }

      if(
        staffId ===
        "takeuchi"
      ){
        return "竹内";
      }

      return "—";

    };


  /* =========================
     日付表示
  ========================= */

  const formatVisitDate =
    value => {

      if(!value){
        return "—";
      }

      const parts =
        String(value)
          .split("-");

      if(
        parts.length !== 3
      ){
        return value;
      }

      return (
        `${Number(parts[0])}/` +
        `${Number(parts[1])}/` +
        `${Number(parts[2])}`
      );

    };


  /* =========================
     情報ボックス作成
  ========================= */

  const createInfo =
    (
      label,
      value
    ) => {

      const box =
        document.createElement(
          "div"
        );

      box.className =
        "todayCustomerInfo";

      const labelElement =
        document.createElement(
          "span"
        );

      labelElement.className =
        "todayCustomerInfoLabel";

      labelElement.textContent =
        label;

      const valueElement =
        document.createElement(
          "div"
        );

      valueElement.className =
        "todayCustomerInfoValue";

      valueElement.textContent =
        value ?? "—";

      box.appendChild(
        labelElement
      );

      box.appendChild(
        valueElement
      );

      return box;

    };


  /* =========================
     予約ごとにカード表示
  ========================= */

  currentBookings.forEach(
    booking => {

      const customer =
        booking.customerId
          ? customerMap.get(
              booking.customerId
            )
          : null;


      const card =
        document.createElement(
          "article"
        );

      card.className =
        "todayCustomerCard";

      if(
  booking.status === "visited"
){
  card.classList.add(
    "todayCustomerCardVisited"
  );
}


      /* 上段 */

      const main =
        document.createElement(
          "div"
        );

      main.className =
        "todayCustomerMain";


      const name =
        document.createElement(
          "div"
        );

      name.className =
        "todayCustomerName";

      name.textContent =
        `${
          customer?.name ||
          booking.customerName ||
          "お名前未登録"
        } 様`;


      const time =
        document.createElement(
          "div"
        );

      time.className =
        "todayCustomerTime";

      time.textContent =
        booking.start ||
        booking.startTime ||
        "—";
      
　　　if(
  booking.status === "visited"
){

  const visitedBadge =
    document.createElement(
      "span"
    );

  visitedBadge.className =
    "todayCustomerVisitedBadge";

  visitedBadge.textContent =
    "清算済み";

  time.appendChild(
    visitedBadge
  );
}

      main.appendChild(
        name
      );

      main.appendChild(
        time
      );

      card.appendChild(
        main
      );


      /* 情報 */

      const infoGrid =
        document.createElement(
          "div"
        );

      infoGrid.className =
        "todayCustomerInfoGrid";


      const menuText =
        Array.isArray(
          booking.menuLabels
        )
          ? booking.menuLabels.join("＋")
          : (
              booking.menuLabels ||
              "—"
            );


      infoGrid.appendChild(
        createInfo(
          "担当",
          staffName(
            booking.staffId
          )
        )
      );

      infoGrid.appendChild(
        createInfo(
          "メニュー",
          menuText
        )
      );

      infoGrid.appendChild(
        createInfo(
          "電話番号",
          customer?.phone ||
          booking.customerPhone ||
          "未登録"
        )
      );

      infoGrid.appendChild(
        createInfo(
          "誕生月",
          customer?.birth_month
            ? `${customer.birth_month}月`
            : (
                booking.birthMonth
                  ? `${booking.birthMonth}月`
                  : "未登録"
              )
        )
      );

      infoGrid.appendChild(
        createInfo(
          "来店回数",
          customer
            ? `${Number(
                customer.visit_count || 0
              )}回`
            : "未連携"
        )
      );

            const previousVisitDate =
        booking.customerId
          ? (
              previousVisitMap.get(
                booking.customerId
              ) ||
              (
                customer?.last_visit_date &&
                customer.last_visit_date <
                  dateKey
                  ? customer.last_visit_date
                  : null
              )
            )
          : null;


      infoGrid.appendChild(
        createInfo(
          "前回来店",
          booking.customerId
            ? formatVisitDate(
                previousVisitDate
              )
            : "未連携"
        )
      );


      card.appendChild(
        infoGrid
      );


      /* 顧客メモ */

      if(
        customer?.note
      ){

        const note =
          document.createElement(
            "div"
          );

        note.className =
          "todayCustomerNote";

        note.textContent =
          `顧客メモ：${customer.note}`;

        card.appendChild(
          note
        );

      }
      
      /* 予約メモ */

if(
  booking.note
){

  const bookingNote =
    document.createElement(
      "div"
    );

  bookingNote.className =
    "todayCustomerNote";

  bookingNote.textContent =
    `予約メモ：${booking.note}`;

  card.appendChild(
    bookingNote
  );

}

      /* 顧客詳細 */

      if(
        booking.customerId
      ){

        const actions =
          document.createElement(
            "div"
          );

        actions.className =
          "todayCustomerActions";


        const detailLink =
          document.createElement(
            "a"
          );

        detailLink.className =
          "scheduleBtn scheduleBtnGhost";

        detailLink.href =
          `customer-detail.html?id=${
            encodeURIComponent(
              booking.customerId
            )
          }`;

        detailLink.textContent =
          "顧客詳細を見る";


        actions.appendChild(
          detailLink
        );

        card.appendChild(
          actions
        );

      }


      list.appendChild(
        card
      );

    }
  );

}

/* =========================
   重複予約の表示位置を計算
========================= */

function createBookingLaneData(
  staffBookings
){
  const sortedBookings = [
    ...staffBookings
  ].sort(
    (bookingA, bookingB) => {
      const startDifference =
        timeToMinutes(
          bookingA.start
        ) -
        timeToMinutes(
          bookingB.start
        );

      if(startDifference !== 0){
        return startDifference;
      }

      return (
        timeToMinutes(
          bookingA.end
        ) -
        timeToMinutes(
          bookingB.end
        )
      );
    }
  );

  const laneEndTimes = [];

  const laneMap =
    new Map();

  sortedBookings.forEach(
    booking => {
      const bookingStart =
        timeToMinutes(
          booking.start
        );

      const bookingEnd =
        timeToMinutes(
          booking.end
        );

      let laneIndex =
        laneEndTimes.findIndex(
          laneEndTime =>
            bookingStart >=
            laneEndTime
        );

      if(laneIndex === -1){
        laneIndex =
          laneEndTimes.length;

        laneEndTimes.push(
          bookingEnd
        );
      }else{
        laneEndTimes[
          laneIndex
        ] = bookingEnd;
      }

      laneMap.set(
        booking.id,
        laneIndex
      );
    }
  );

  return {
    laneMap,

    laneCount:
      Math.max(
        1,
        laneEndTimes.length
      )
  };
}

function getScheduleSlotWidth(){
  const rootStyle =
    getComputedStyle(
      document.documentElement
    );

  const cssValue =
    rootStyle.getPropertyValue(
      "--schedule-slot-width"
    );

  return (
    parseFloat(cssValue) ||
    46
  );
}

function renderStaffRow(
  staff,
  currentBookings,
  isClosedDay
){

  const dateKey =
    toDateKey(viewDate);

  const staffDayOff =
    staffDaysOff.find(
      dayOff =>
        dayOff.staff_id === staff.id &&
        dayOff.off_date === dateKey
    );

  const staffIsOff =
    Boolean(staffDayOff);

  const staffBookings =
    currentBookings.filter(
      booking =>
        booking.staffId ===
          staff.id
    );

  const {
    laneMap,
    laneCount
  } =
    createBookingLaneData(
      staffBookings
    );

  /*
    予約1段：104px
    重複するたびに96pxずつ追加
  */
  const rowHeight =
    104 +
    (
      laneCount - 1
    ) * 96;

  const staffCell =
    document.createElement("div");

  staffCell.className =
    "scheduleStaffCell";

  staffCell.style.height =
    `${rowHeight}px`;

  staffCell.innerHTML =
  `<div class="scheduleStaffName">` +
    `${escapeHtml(staff.name)}` +
  `</div>` +

  `<div class="scheduleStaffMeta">` +
    `${escapeHtml(staff.hours)}` +
  `</div>` +

  (
    staffIsOff
      ? `<span class="scheduleStaffOffBadge">休み</span>`
      : `<span class="scheduleStaffBadge">予約 ${staffBookings.length}件</span>`
  );

  scheduleGrid.appendChild(
    staffCell
  );

  for(
    let slotIndex = 0;
    slotIndex < SLOT_COUNT;
    slotIndex++
  ){
    const minutes =
      START_MINUTES +
      slotIndex * SLOT_MINUTES;

    const time =
      minutesToTime(minutes);

    const slotCell =
      document.createElement("div");

    slotCell.className =
      "scheduleSlotCell";

    slotCell.style.height =
      `${rowHeight}px`;

    if(minutes % 60 === 0){
      slotCell.classList.add(
        "scheduleSlotCellHour"
      );
    }

    slotCell.dataset.staffId =
      staff.id;

    slotCell.dataset.time =
      time;

if(isClosedDay){

  /*
    定休日はすべての時間枠を
    予約入力不可にする
  */
  slotCell.classList.add(
    "scheduleSlotCellClosedDay"
  );

}else if(staffIsOff){

  /*
    スタッフ休日は
    新しい予約を入力不可にする
  */
  slotCell.classList.add(
    "scheduleSlotCellStaffOff"
  );

}else if(
  minutes >
  LAST_RECEPTION_MINUTES
){

  /*
    18:15以降は施術表示専用。
    新しい予約の開始場所にはしない。
  */
  slotCell.classList.add(
    "scheduleSlotCellClosed"
  );

}else{

  slotCell.addEventListener(
    "click",
    () => {
      openNewBooking(
        staff.id,
        time
      );
    }
  );

}

    const startingBookings =
      staffBookings.filter(
        booking =>
          booking.start === time
      );

    startingBookings.forEach(
      booking => {
        const laneIndex =
          laneMap.get(
            booking.id
          ) || 0;

        const bookingBlock =
          createBookingBlock(
            booking,
            laneIndex
          );

        slotCell.appendChild(
          bookingBlock
        );
      }
    );

    scheduleGrid.appendChild(
      slotCell
    );
  }
}

/* =========================
   予約ブロック
========================= */

function createBookingBlock(
  booking,
  laneIndex = 0
){
  const startMinutes =
    timeToMinutes(
      booking.start
    );

  const endMinutes =
    timeToMinutes(
      booking.end
    );

  const duration =
    Math.max(
      SLOT_MINUTES,
      endMinutes -
      startMinutes
    );

  const slotWidth =
    getScheduleSlotWidth();

  const blockWidth =
    duration /
    SLOT_MINUTES *
    slotWidth -
    4;

  const blockTop =
    8 +
    laneIndex * 96;

  const bookingBlock =
    document.createElement(
      "article"
    );

  bookingBlock.className =
    "scheduleBookingBlock";

  bookingBlock.style.width =
    `${blockWidth}px`;

  bookingBlock.style.top =
    `${blockTop}px`;

  if(
    booking.customerType ===
    "new"
  ){
    bookingBlock.classList.add(
      "scheduleBookingBlockNew"
    );
  }else{
    bookingBlock.classList.add(
      "scheduleBookingBlockRepeat"
    );
  }

  if(
    booking.status ===
    "visited"
  ){
    bookingBlock.classList.add(
      "scheduleBookingBlockVisited"
    );
  }

  if(
    booking.status ===
    "cancelled"
  ){
    bookingBlock.classList.add(
      "scheduleBookingBlockCancelled"
    );
  }

  bookingBlock.innerHTML =
    `<div class="scheduleBookingTop">` +

      `<div class="scheduleBookingName">` +
        `${escapeHtml(
          booking.customerName
        )} 様` +
      `</div>` +

      `<div class="scheduleBookingTime">` +
        `${booking.start}〜${booking.end}` +
      `</div>` +

    `</div>` +

    `<div class="scheduleBookingMenu">` +
      `${escapeHtml(
        booking.menuLabels.join("＋")
      )}` +
    `</div>` +

    `<div class="scheduleBookingTags">` +

      `${
        booking.customerType ===
        "new"
          ? `<span class="scheduleTag">新規</span>`
          : ""
      }` +

      `${
        booking.nomination ===
        "free"
          ? `<span class="scheduleTag">フリー</span>`
          : `<span class="scheduleTag">指名</span>`
      }` +

      `${
        booking.placentaMode ===
        "placenta"
          ? `<span class="scheduleTag">プラセンタカラー</span>`
          : ""
      }` +

    `</div>`;

  bookingBlock.addEventListener(
    "click",
    event => {
      event.stopPropagation();

      openEditBooking(
        booking.id
      );
    }
  );

  return bookingBlock;
}

/* =========================
   入力画面
========================= */

function resetBookingForm(){
  editingBookingId = null;

  selectedCustomerId = null;

  selectedMenus =
    new Set();

  selectedCustomerType =
    "repeat";

  selectedNomination =
    "nomination";

  selectedColorType = "";

  selectedPlacentaMode =
    "normal";

  bookingModalTitle.textContent =
    "予約入力";

  customerNameInput.value = "";

  customerPhoneInput.value = "";

customerBirthMonthSelect.value = "";

  staffSelect.value =
    STAFFS[0].id;

  startTimeSelect.value =
    "09:30";

  sourceSelect.value = "";

  noteInput.value = "";

  formMessage.textContent = "";

  cancelBookingBtn
    .classList
    .add("hidden");

  visitedBookingBtn
  ?.classList
  .add("hidden");

  updateFormDisplay();
}

function openNewBooking(
  staffId,
  startTime
){
  resetBookingForm();

  staffSelect.value =
    staffId ||
    STAFFS[0].id;

  startTimeSelect.value =
    startTime ||
    "09:30";

  updateFormDisplay();

  openBookingModal();
}

function openEditBooking(
  bookingId
){
  const booking =
    bookings.find(
      row =>
        row.id === bookingId
    );

  if(!booking){
    return;
  }

  resetBookingForm();

  editingBookingId =
    bookingId;

  bookingModalTitle.textContent =
    "予約内容の編集";

  customerNameInput.value =
    booking.customerName || "";

  customerPhoneInput.value =
  booking.customerPhone || "";

customerBirthMonthSelect.value =
  booking.birthMonth
    ? String(booking.birthMonth)
    : "";

  staffSelect.value =
    booking.staffId;

  startTimeSelect.value =
    booking.start;

  sourceSelect.value =
    booking.source || "";

  noteInput.value =
    booking.note || "";

  selectedCustomerType =
    booking.customerType ||
    "repeat";

  selectedNomination =
    booking.nomination ||
    "nomination";

  selectedMenus =
    new Set(
      booking.menus || []
    );

  selectedColorType =
    booking.colorType || "";

  selectedPlacentaMode =
    booking.placentaMode ||
    "normal";

  cancelBookingBtn
  .classList
  .remove("hidden");

/*
  清算済みボタン
  ・未来予約 → 非表示
  ・清算済み → 表示するが押せない
  ・今日または過去 → 清算済みにできる
*/
const todayKey =
  toDateKey(
    new Date()
  );

if(
  booking.date >
  todayKey
){

  visitedBookingBtn
    ?.classList
    .add("hidden");

}else{

  visitedBookingBtn
    ?.classList
    .remove("hidden");

  if(
    booking.status ===
    "visited"
  ){

    visitedBookingBtn.disabled =
      true;

    visitedBookingBtn.textContent =
      "清算済み";

  }else{

    visitedBookingBtn.disabled =
      false;

    visitedBookingBtn.textContent =
      "清算済みにする";

  }

}

  updateFormDisplay();

  openBookingModal();
}

function openBookingModal(){
  bookingModal
    .classList
    .remove("hidden");

  bookingModal.setAttribute(
    "aria-hidden",
    "false"
  );

  setTimeout(
    () => {
      customerNameInput.focus();
    },
    30
  );
}

function closeBookingModal(){
  bookingModal
    .classList
    .add("hidden");

  bookingModal.setAttribute(
    "aria-hidden",
    "true"
  );
}

/* =========================
   入力画面の表示更新
========================= */

function updateFormDisplay(){
  document
    .querySelectorAll(
      "[data-customer-type]"
    )
    .forEach(
      button => {
        button.classList.toggle(
          "active",
          button.dataset
            .customerType ===
            selectedCustomerType
        );
      }
    );

  document
    .querySelectorAll(
      "[data-nomination]"
    )
    .forEach(
      button => {
        button.classList.toggle(
          "active",
          button.dataset
            .nomination ===
            selectedNomination
        );
      }
    );

  document
    .querySelectorAll(
      "[data-placenta]"
    )
    .forEach(
      button => {
        button.classList.toggle(
          "active",
          button.dataset
            .placenta ===
            selectedPlacentaMode
        );
      }
    );

  updateMenuAvailability();

  updateColorDisplay();

  updateEndTimeDisplay();
}

function updateMenuAvailability(){
  const selectedStaffId =
    staffSelect.value;

  document
    .querySelectorAll(
      "[data-menu-id]"
    )
    .forEach(
      button => {
        const menuId =
          button.dataset.menuId;

        const menu =
          getMenuById(menuId);

        const onlyStaffDisabled =
          menu.onlyStaff &&
          menu.onlyStaff !==
            selectedStaffId;

        const disabledForStaff =
          (
            menu.disabledStaffs ||
            []
          ).includes(
            selectedStaffId
          );

        const disabled =
          onlyStaffDisabled ||
          disabledForStaff;

        button.disabled =
          disabled;

        button.classList.toggle(
          "disabled",
          disabled
        );

        if(
          disabled &&
          selectedMenus.has(
            menuId
          )
        ){
          selectedMenus.delete(
            menuId
          );
        }

        button.classList.toggle(
          "active",
          selectedMenus.has(
            menuId
          )
        );
      }
    );
}

function updateColorDisplay(){
  const colorSelected =
    hasSelectedColorMenu();

  colorOptionsSection
    .classList
    .toggle(
      "hidden",
      !colorSelected
    );

  document
    .querySelectorAll(
      "[data-color-type]"
    )
    .forEach(
      button => {
        button.classList.toggle(
          "active",
          button.dataset
            .colorType ===
            selectedColorType
        );
      }
    );

  const placentaAvailable =
    selectedColorType ===
      "gray" ||
    selectedColorType ===
      "fashion";

  placentaChoice
    .classList
    .toggle(
      "hidden",
      !placentaAvailable
    );

  if(!placentaAvailable){
    selectedPlacentaMode =
      "normal";
  }
}

function calculateEndTime(){
  const duration =
    getSelectedDuration();

  if(duration <= 0){
    return "—";
  }

  const startMinutes =
    timeToMinutes(
      startTimeSelect.value
    );

  return minutesToTime(
    startMinutes +
    duration
  );
}

function updateEndTimeDisplay(){
  endTimeDisplay.textContent =
    calculateEndTime();
}

/* =========================
   メニュー選択
========================= */

function toggleMenu(menuId){
  const menu =
    getMenuById(menuId);

  if(!menu){
    return;
  }

  if(
    selectedMenus.has(
      menuId
    )
  ){
    selectedMenus.delete(
      menuId
    );
  }else{
    const combinationSelected =
      COMBINATION_MENUS.some(
        item =>
          item.id === menuId
      );

    if(combinationSelected){
      COMBINATION_MENUS
        .forEach(
          item => {
            selectedMenus.delete(
              item.id
            );
          }
        );
    }

    selectedMenus.add(
      menuId
    );
  }

  updateFormDisplay();
}

/* =========================
   重複確認
========================= */

function hasBookingOverlap(
  candidate
){
  return bookings.some(
    booking => {
      if(
        booking.id ===
          editingBookingId ||
        booking.status ===
          "cancelled"
      ){
        return false;
      }

      if(
        booking.date !==
          candidate.date ||
        booking.staffId !==
          candidate.staffId
      ){
        return false;
      }

      const candidateStart =
        timeToMinutes(
          candidate.start
        );

      const candidateEnd =
        timeToMinutes(
          candidate.end
        );

      const bookingStart =
        timeToMinutes(
          booking.start
        );

      const bookingEnd =
        timeToMinutes(
          booking.end
        );

      return (
        candidateStart <
          bookingEnd &&
        candidateEnd >
          bookingStart
      );
    }
  );
}

/* =========================
   メニュー別の最終受付
========================= */

function includesColorOrPermMenu(){
  const colorOrPermMenuIds =
    new Set([
      "color",
      "perm",
      "cut_color",
      "cut_perm",
      "cut_color_basic",
      "cut_perm_basic",
      "color_treatment"
    ]);

  return [
    ...selectedMenus
  ].some(
    menuId =>
      colorOrPermMenuIds.has(
        menuId
      )
  );
}

function getLatestReceptionMinutes(){
  if(includesColorOrPermMenu()){
    return (
      COLOR_PERM_LAST_RECEPTION_MINUTES
    );
  }

  return LAST_RECEPTION_MINUTES;
}

function getLatestReceptionLabel(){
  return minutesToTime(
    getLatestReceptionMinutes()
  );
}

/* =========================
   顧客候補
========================= */

async function loadCustomerCandidates(
  customerName,
  customerPhone,
  birthMonth
){

  const {
    data,
    error
  } =
    await sb.rpc(
      "get_customer_candidates_for_booking",
      {
        p_customer_name:
          customerName,

        p_customer_phone:
          customerPhone || null,

        p_birth_month:
          birthMonth || null
      }
    );

  if(error){
    throw error;
  }

  return data ?? [];

}

function hideCustomerCandidates(){

  customerCandidateArea
    ?.classList
    .add("hidden");

  if(customerCandidateMessage){
    customerCandidateMessage.textContent = "";
  }

  if(customerCandidateList){
    customerCandidateList.innerHTML = "";
  }

}

function renderCustomerCandidates(
  candidates
){

  if(
    !customerCandidateArea ||
    !customerCandidateMessage ||
    !customerCandidateList
  ){
    return;
  }

  customerCandidateMessage.textContent =
    `同じお客様候補が${candidates.length}名見つかりました。`;

  customerCandidateList.innerHTML = "";

  candidates.forEach(
    customer => {

      const staffName =
        customer.primary_staff_id ===
        "kitamura"
          ? "北村"
          :
        customer.primary_staff_id ===
        "yamazaki"
          ? "山崎"
          :
        customer.primary_staff_id ===
        "takeuchi"
          ? "竹内"
          : "—";

      const item =
        document.createElement(
          "div"
        );

      item.style.marginTop =
        "10px";

      item.style.padding =
        "12px";

      item.style.border =
        "1px solid #ddd";

      item.style.borderRadius =
        "10px";

      item.innerHTML = `
  <div>
    <strong>
      ${escapeHtml(customer.name)}
    </strong>
  </div>

  <div>
    電話：
    ${escapeHtml(customer.phone || "未登録")}
  </div>

  <div>
    誕生月：
    ${
      customer.birth_month
        ? `${customer.birth_month}月`
        : "未登録"
    }
  </div>


  <div>
    主担当：
    ${staffName}
  </div>

  <div>
    最終来店：
    ${customer.last_visit_date || "—"}
  </div>

  <div style="margin-top:10px;">
    <button
      type="button"
      class="scheduleBtn"
      data-customer-candidate-id="${customer.customer_id}"
    >
      このお客様を選ぶ
    </button>
  </div>
`;

      const selectButton =
  item.querySelector(
    "[data-customer-candidate-id]"
  );

selectButton
  ?.addEventListener(
    "click",
    () => {

      selectedCustomerId =
  customer.customer_id;

customerCandidateMessage.textContent =
  `${customer.name} 様を選択しました。`;

customerCandidateList.innerHTML =
  `
    <div style="
      margin-top:10px;
      padding:12px;
      border-radius:10px;
      background:#f3f8f3;
      font-weight:700;
    ">
      このお客様で予約します。
      下の「予約を保存」を押してください。
    </div>
  `;

customerCandidateArea
  ?.classList
  .remove("hidden");

formMessage.textContent = "";

    }
  );

      customerCandidateList
        .appendChild(item);

    }
  );

  customerCandidateArea
    .classList
    .remove("hidden");

}

/* =========================
   顧客照合
========================= */

async function findCustomerForBooking(
  customerName,
  customerPhone,
  birthMonth
){

  const {
    data,
    error
  } =
    await sb.rpc(
      "find_customer_for_booking",
      {
        p_customer_name:
          customerName,

        p_customer_phone:
          customerPhone || null,

        p_birth_month:
          birthMonth || null
      }
    );

  if(error){
    throw error;
  }

  if(
    !Array.isArray(data) ||
    data.length === 0
  ){
    return {
      matchStatus:
        "none",

      customerId:
        null,

      matchCount:
        0
    };
  }

  return {
    matchStatus:
      data[0].match_status,

    customerId:
      data[0].customer_id,

    matchCount:
      data[0].match_count
  };

}

/* =========================
   保存
========================= */

async function saveBooking(){
  formMessage.textContent = "";

  hideCustomerCandidates();

  const customerName =
    customerNameInput
      .value
      .trim();

  if(!customerName){
    formMessage.textContent =
      "お客様名を入力してください。";

    customerNameInput.focus();

    return;
  }

  const customerPhone =
  customerPhoneInput
    .value
    .replace(/\D/g, "");

const birthMonthValue =
  customerBirthMonthSelect.value;

const birthMonth =
  birthMonthValue
    ? Number(birthMonthValue)
    : null;

 if(
  !customerPhone &&
  !birthMonth
){
  const message =
    "電話番号または誕生月のどちらかを入力してください。";

  formMessage.textContent =
    message;

  window.alert(
    message
  );

  return;
}

  if(selectedMenus.size === 0){
    formMessage.textContent =
      "メニューを1つ以上選んでください。";

    return;
  }

  if(
    hasSelectedColorMenu() &&
    !selectedColorType
  ){
    formMessage.textContent =
      "カラーの種類を選んでください。";

    return;
  }

  const endTime =
    calculateEndTime();

  if(endTime === "—"){
    formMessage.textContent =
      "終了時間を計算できませんでした。";

    return;
  }

  const selectedStartMinutes =
  timeToMinutes(
    startTimeSelect.value
  );

const latestReceptionMinutes =
  getLatestReceptionMinutes();

if(
  selectedStartMinutes >
  latestReceptionMinutes
){
  formMessage.textContent =
    `このメニューの最終受付は${getLatestReceptionLabel()}です。開始時間を変更してください。`;

  return;
}

if(
  timeToMinutes(endTime) >
  DISPLAY_END_MINUTES
){
  formMessage.textContent =
    "終了予定が予約表の表示時間を超えています。開始時間を変更してください。";

  return;
}

  let matchedCustomerId =
  null;

/*
  すでに顧客IDが付いている予約なら
  その紐付けを維持する
*/
const existingBooking =
  editingBookingId
    ? bookings.find(
        row =>
          row.id ===
          editingBookingId
      )
    : null;

if(selectedCustomerId){

  matchedCustomerId =
    selectedCustomerId;

}else if(existingBooking?.customerId){

  matchedCustomerId =
    existingBooking.customerId;

}else{

  try{

    const customerMatch =
      await findCustomerForBooking(
        customerName,
        customerPhone,
        birthMonth
      );

    /*
      1人だけ一致した場合のみ
      自動で顧客へ紐付ける
    */
    if(
  customerMatch.matchStatus ===
  "matched"
){

  matchedCustomerId =
    customerMatch.customerId;

}else if(
  customerMatch.matchStatus ===
  "none"
){

  const {
    data: newCustomerId,
    error: createCustomerError
  } =
    await sb.rpc(
      "create_store_customer",
      {
        p_customer_name:
          customerName,

        p_customer_phone:
          customerPhone || null,

        p_birth_month:
          birthMonth || null,

        p_staff_id:
          staffSelect.value,

        p_nomination:
          selectedNomination
      }
    );

  if(createCustomerError){
    throw createCustomerError;
  }

  matchedCustomerId =
    newCustomerId;

}

  else if(
  customerMatch.matchStatus ===
  "multiple"
){

  const candidates =
    await loadCustomerCandidates(
      customerName,
      customerPhone,
      birthMonth
    );

  renderCustomerCandidates(
  candidates
);

formMessage.textContent =
  "同じお客様候補が複数見つかりました。該当するお客様を選んでください。";

setTimeout(
  () => {

    customerCandidateArea
      ?.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });

  },
  100
);

return;

}  

  }catch(error){

    console.error(
      "顧客照合エラー:",
      error
    );

    formMessage.textContent =
      "顧客情報を確認できませんでした。";

    return;

  }

}

  const bookingData = {
    id:
      editingBookingId || null,

    date:
      toDateKey(viewDate),

    staffId:
      staffSelect.value,

    customerName,

    customerId:
  matchedCustomerId,

    customerPhone,

birthMonth,

    start:
      startTimeSelect.value,

    end:
      endTime,

    customerType:
      selectedCustomerType,

    nomination:
      selectedNomination,

    menus:[
      ...selectedMenus
    ],

    menuLabels:
      getSelectedMenuLabels(),

    colorType:
      hasSelectedColorMenu()
        ? selectedColorType
        : "",

    placentaMode:
      hasSelectedColorMenu()
        ? selectedPlacentaMode
        : "normal",

    source:
      sourceSelect.value,

    note:
      noteInput.value.trim(),

    status:
      "reserved"
  };

  if(
    hasBookingOverlap(
      bookingData
    )
  ){
    const continueSaving =
      window.confirm(
        "この時間には別の予約があります。\n重ねて予約しますか？"
      );

    if(!continueSaving){
      return;
    }
  }

  saveBookingBtn.disabled = true;

  saveBookingBtn.textContent =
    "保存中…";

  try{
    if(editingBookingId){
      const {
        error
      } =
        await sb
          .from("appointments")
          .update(
            bookingToDatabaseRow(
              bookingData
            )
          )
          .eq(
            "id",
            editingBookingId
          );

      if(error){
        throw error;
      }
    }else{
      const insertData =
        bookingToDatabaseRow(
          bookingData
        );

      const {
        error
      } =
        await sb
          .from("appointments")
          .insert(
            insertData
          );

      if(error){
        throw error;
      }
    }

    await loadBookingsFromSupabase();

    closeBookingModal();

    renderSchedule();

  }catch(error){
    console.error(
      "予約保存エラー:",
      error
    );

    formMessage.textContent =
      "予約を保存できませんでした。通信状態またはログイン状態を確認してください。";

  }finally{
    saveBookingBtn.disabled =
      false;

    saveBookingBtn.textContent =
      "予約を保存";
  }
}

/* =========================
   清算済み
========================= */

async function markBookingVisited(){

  if(!editingBookingId){
    return;
  }

  const booking =
    bookings.find(
      row =>
        row.id ===
        editingBookingId
    );

  if(!booking){
    return;
  }

  const confirmed =
    window.confirm(
      `${booking.customerName} 様を清算済みにしますか？`
    );

  if(!confirmed){
    return;
  }

  visitedBookingBtn.disabled =
    true;

  visitedBookingBtn.textContent =
    "処理中…";

  try{

    const {
      data,
      error
    } =
      await sb.rpc(
        "mark_appointment_visited",
        {
          p_appointment_id:
            editingBookingId
        }
      );

    if(error){
      throw error;
    }

    await loadBookingsFromSupabase();

    closeBookingModal();

    renderSchedule();

  }catch(error){

    console.error(
      "清算済み処理エラー:",
      error
    );

    formMessage.textContent =
      "清算済みに変更できませんでした。";

  }finally{

    visitedBookingBtn.disabled =
      false;

    visitedBookingBtn.textContent =
      "清算済みにする";

  }

}

/* =========================
   キャンセル
========================= */

async function cancelBooking(){
  if(!editingBookingId){
    return;
  }

  const booking =
    bookings.find(
      row =>
        row.id ===
        editingBookingId
    );

  if(!booking){
    return;
  }

  const confirmed =
    window.confirm(
      `${booking.customerName} 様の予約をキャンセルしますか？`
    );

  if(!confirmed){
    return;
  }

  cancelBookingBtn.disabled =
    true;

  cancelBookingBtn.textContent =
    "処理中…";

  try{
    const {
      error
    } =
      await sb
        .from("appointments")
        .update({
          status:
            "cancelled",

          updated_at:
            new Date()
              .toISOString()
        })
        .eq(
          "id",
          editingBookingId
        );

    if(error){
      throw error;
    }

    /*
  清算済み予約をキャンセルした場合は
  顧客の来店実績を再計算
*/
if(
  booking.status === "visited" &&
  booking.customerId
){

  const {
    error: recalculateError
  } =
    await sb.rpc(
      "recalculate_customer_visits",
      {
        p_customer_id:
          booking.customerId
      }
    );

  if(recalculateError){
    throw recalculateError;
  }

}

    await loadBookingsFromSupabase();

    closeBookingModal();

    renderSchedule();

  }catch(error){
    console.error(
      "予約キャンセルエラー:",
      error
    );

    formMessage.textContent =
      "予約をキャンセルできませんでした。";

  }finally{
    cancelBookingBtn.disabled =
      false;

    cancelBookingBtn.textContent =
      "予約をキャンセル";
  }
}

/* =========================
   イベント
========================= */

function setupEvents(){
  prevDayBtn.addEventListener(
    "click",
    () => {
      viewDate =
        addDays(
          viewDate,
          -1
        );

      renderSchedule();
    }
  );

  nextDayBtn.addEventListener(
    "click",
    () => {
      viewDate =
        addDays(
          viewDate,
          1
        );

      renderSchedule();
    }
  );

  const datePickerBtn =
  document.getElementById(
    "datePickerBtn"
  );

const scheduleDatePicker =
  document.getElementById(
    "scheduleDatePicker"
  );

datePickerBtn?.addEventListener(
  "click",
  () => {

    scheduleDatePicker.value =
      toDateKey(viewDate);

    if(
      typeof scheduleDatePicker.showPicker
        === "function"
    ){
      scheduleDatePicker.showPicker();
    }else{
      scheduleDatePicker.focus();
      scheduleDatePicker.click();
    }

  }
);

scheduleDatePicker?.addEventListener(
  "change",
  () => {

    /* 日付選択カレンダー */

const datePickerBtn =
  document.getElementById("datePickerBtn");

const scheduleCalendarModal =
  document.getElementById("scheduleCalendarModal");

const scheduleCalendarGrid =
  document.getElementById("scheduleCalendarGrid");

const calendarMonthTitle =
  document.getElementById("calendarMonthTitle");

const calendarPrevMonthBtn =
  document.getElementById("calendarPrevMonthBtn");

const calendarNextMonthBtn =
  document.getElementById("calendarNextMonthBtn");

const calendarCloseBtn =
  document.getElementById("calendarCloseBtn");

let calendarViewDate = new Date();

function renderScheduleCalendar() {

  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();

  calendarMonthTitle.textContent =
    `${year}年${month + 1}月`;

  scheduleCalendarGrid.replaceChildren();

  const weekdays =
    ["日", "月", "火", "水", "木", "金", "土"];

  weekdays.forEach((label, index) => {

    const cell = document.createElement("div");

    cell.className = "scheduleCalendarWeekday";
    cell.textContent = label;

    if (index === 0) cell.classList.add("sunday");
    if (index === 6) cell.classList.add("saturday");

    scheduleCalendarGrid.appendChild(cell);

  });

  const firstDay =
    new Date(year, month, 1).getDay();

  const lastDay =
    new Date(year, month + 1, 0).getDate();

  const todayKey = toDateKey(new Date());
  const selectedKey = toDateKey(viewDate);

  for (let i = 0; i < firstDay; i++) {
    scheduleCalendarGrid.appendChild(
      document.createElement("div")
    );
  }

  for (let day = 1; day <= lastDay; day++) {

    const date = new Date(year, month, day);
    const dateKey = toDateKey(date);

    const btn = document.createElement("button");

    btn.type = "button";
    btn.className = "scheduleCalendarDay";
    btn.textContent = day;
    btn.setAttribute("aria-label",
      `${year}年${month + 1}月${day}日`
    );

    if (date.getDay() === 0) {
      btn.classList.add("sunday");
    }

    if (date.getDay() === 6) {
      btn.classList.add("saturday");
    }

    if (dateKey === todayKey) {
      btn.classList.add("isToday");
    }

    if (dateKey === selectedKey) {
      btn.classList.add("isSelected");
    }

    btn.addEventListener("click", () => {

      viewDate = new Date(year, month, day);

      scheduleCalendarModal.hidden = true;

      renderSchedule();

    });

    scheduleCalendarGrid.appendChild(btn);

  }

}

datePickerBtn?.addEventListener("click", () => {

  calendarViewDate = new Date(
    viewDate.getFullYear(),
    viewDate.getMonth(),
    1
  );

  renderScheduleCalendar();

  scheduleCalendarModal.hidden = false;

});

calendarPrevMonthBtn?.addEventListener("click", () => {

  calendarViewDate = new Date(
    calendarViewDate.getFullYear(),
    calendarViewDate.getMonth() - 1,
    1
  );

  renderScheduleCalendar();

});

calendarNextMonthBtn?.addEventListener("click", () => {

  calendarViewDate = new Date(
    calendarViewDate.getFullYear(),
    calendarViewDate.getMonth() + 1,
    1
  );

  renderScheduleCalendar();

});

calendarCloseBtn?.addEventListener("click", () => {

  scheduleCalendarModal.hidden = true;

});

scheduleCalendarModal?.addEventListener("click", (event) => {

  if (event.target === scheduleCalendarModal) {
    scheduleCalendarModal.hidden = true;
  }

});

  todayBtn.addEventListener(
    "click",
    () => {
      const today =
        new Date();

      viewDate =
        new Date(
          today.getFullYear(),
          today.getMonth(),
          today.getDate()
        );

      renderSchedule();
    }
  );

  newBookingBtn.addEventListener(
    "click",
    () => {
      openNewBooking(
        STAFFS[0].id,
        "09:30"
      );
    }
  );

  modalCloseBtn.addEventListener(
    "click",
    closeBookingModal
  );

  modalCancelBtn.addEventListener(
    "click",
    closeBookingModal
  );

  const modalBackdrop =
    document.querySelector(
      "[data-close='true']"
    );

  modalBackdrop
    ?.addEventListener(
      "click",
      closeBookingModal
    );

  staffSelect.addEventListener(
    "change",
    updateFormDisplay
  );

  startTimeSelect.addEventListener(
    "change",
    updateEndTimeDisplay
  );

  document.addEventListener(
    "click",
    event => {
      const menuButton =
        event.target.closest(
          "[data-menu-id]"
        );

      if(menuButton){
        toggleMenu(
          menuButton.dataset
            .menuId
        );

        return;
      }

      const colorButton =
        event.target.closest(
          "[data-color-type]"
        );

      if(colorButton){
        selectedColorType =
          colorButton.dataset
            .colorType;

        updateFormDisplay();

        return;
      }

      const customerTypeButton =
        event.target.closest(
          "[data-customer-type]"
        );

      if(customerTypeButton){
        selectedCustomerType =
          customerTypeButton
            .dataset
            .customerType;

        updateFormDisplay();

        return;
      }

      const nominationButton =
        event.target.closest(
          "[data-nomination]"
        );

      if(nominationButton){
        selectedNomination =
          nominationButton
            .dataset
            .nomination;

        updateFormDisplay();

        return;
      }

      const placentaButton =
        event.target.closest(
          "[data-placenta]"
        );

      if(placentaButton){
        selectedPlacentaMode =
          placentaButton
            .dataset
            .placenta;

        updateFormDisplay();
      }
    }
  );

  saveBookingBtn.addEventListener(
    "click",
    saveBooking
  );

  cancelBookingBtn.addEventListener(
    "click",
    cancelBooking
  );

  visitedBookingBtn
  ?.addEventListener(
    "click",
    markBookingVisited
  );

  document.addEventListener(
    "keydown",
    event => {
      if(
        event.key === "Escape" &&
        !bookingModal
          .classList
          .contains("hidden")
      ){
        closeBookingModal();
      }
    }
  );
}

/* =========================
   開始
========================= */

async function initializeSchedule(){
  renderStaffOptions();

  renderTimeOptions();

  renderMenuButtons();

  renderColorTypeButtons();

  setupEvents();

  daySummary.textContent =
    "予約を読み込み中…";

  try{
    const {
      data: sessionData,
      error: sessionError
    } =
      await sb.auth.getSession();

    if(sessionError){
      console.error(
        "ログイン確認エラー:",
        sessionError
      );

      throw new Error(
        "ログイン情報の確認中にエラーが発生しました。"
      );
    }

    if(!sessionData.session){
      window.alert(
        "予約表を使うにはログインが必要です。カレンダー画面でログインしてください。"
      );

      window.location.href =
        "index.html";

      return;
    }

    await loadBookingsFromSupabase();

await loadStaffDaysOffFromSupabase();

renderSchedule();

setupReservationRealtime();

  }catch(error){
    console.error(
      "予約表初期化エラー:",
      error
    );

    daySummary.textContent =
      "予約を読み込めませんでした";

    window.alert(
      `予約データを読み込めませんでした。\n\n${error.message || "原因不明のエラーです。"}`
    );
  }
}

/* =========================
   新しいネット予約通知
========================= */

const newReservationNotice =
  document.getElementById(
    "newReservationNotice"
  );

const refreshScheduleBtn =
  document.getElementById(
    "refreshScheduleBtn"
  );

let reservationRealtimeChannel = null;

function showNewReservationNotice(){
  if(!newReservationNotice){
    return;
  }

  newReservationNotice.hidden =
    false;
}

function hideNewReservationNotice(){
  if(!newReservationNotice){
    return;
  }

  newReservationNotice.hidden =
    true;
}

function setupReservationRealtime(){
  if(reservationRealtimeChannel){
    return;
  }

  reservationRealtimeChannel =
    sb
      .channel(
        "schedule-new-reservations"
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "appointments"
        },
        payload => {
          console.log(
            "新しい予約を検知:",
            payload
          );

          const newBooking =
            payload.new;

          if(
            newBooking &&
            newBooking.source === "WEB"
          ){
            showNewReservationNotice();
          }
        }
      )
      .subscribe(
        status => {
          console.log(
            "Realtime status:",
            status
          );
        }
      );
}

async function refreshScheduleFromSupabase(){
  if(!refreshScheduleBtn){
    return;
  }

  refreshScheduleBtn.disabled =
    true;

  refreshScheduleBtn.textContent =
    "更新中…";

  try{
    await loadBookingsFromSupabase();

    renderSchedule();

    hideNewReservationNotice();

  }catch(error){
    console.error(
      "予約表更新エラー:",
      error
    );

    window.alert(
      "予約表を更新できませんでした。"
    );

  }finally{
    refreshScheduleBtn.disabled =
      false;

    refreshScheduleBtn.textContent =
      "最新に更新";
  }
}

if(refreshScheduleBtn){
  refreshScheduleBtn
    .addEventListener(
      "click",
      refreshScheduleFromSupabase
    );
}

initializeSchedule();
