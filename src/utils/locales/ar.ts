/* eslint-disable sort-keys-plus/sort-keys */
import {BasicError} from 'utils/errors';

export default {
  auth: {
    button: 'Войти',
    error: 'Неправильный логин или пароль',
    login: 'Логин',
    password: 'Пароль',
  },
  basicErrors: {
    [BasicError.APP_ERROR]: 'Ошибка мобильного приложения.',
    [BasicError.UNEXPECTED_ERROR]:
      'Произошла непредвиденная ошибка. Попробуйте еще раз.',
    [BasicError.VALIDATION_ERROR]: 'Ошибка валидации данных с сервера.',
    [`${BasicError.SERVER_ERROR}_title`]: 'Произошла серверная ошибка',
    [BasicError.SERVER_ERROR]:
      'Произошла серверная ошибка {{error}} в запросе {{request}}',
    [BasicError.NETWORK_ERROR]:
      'Отсутствует подключение к интернету. Проверьте подключение и попробуйте еще раз.',
    [BasicError.ABORT_ERROR]: 'Запрос отменен',
  },
  screen_title: {
    ApiDemo: 'Демо API',
    Auth: 'Авторизация',
    Main: 'Главный экран',
  },
  start: {
    title: 'تم إنشاء هذا التطبيق بالكامل لراحتك',
    subtitle:
      'عناية فاخرة وطقوس سبا — تُقدَّم في منزلك، في الوقت الذي  نختار بعناية الأخصائيات والخدمات وكل التفاصيل، لتستمتعي بالاسترخاء الحقيقييناسبك',
    continue: 'متابعة',
    skip: 'تخطي',
  },
  onboarding: {
    skip: 'يتخطى',
    slide1Title: 'الموعد الحالي',
    slide1Subtitle:
      'ستجدين هنا دائمًا تفاصيل موعدك — الوقت، الحالة، وخيار تعديل خططك بسهولة عند الحاجة',
    slide1Extra: 'يظهر فقط في حال وجود حجز نشط',
    slide2Title: 'إعادة الحجز',
    slide2Subtitle:
      'أحببتِ زيارتك؟ يمكنك إعادة نفس تجربة العناية بكل سهولة. لقد حفظنا كل ما استمتعتِ به بعناية',
    slide3Title: 'موصى به',
    slide3Subtitle:
      'تم اختيار هذه الخدمات والأخصائيات خصيصًا لك، بناءً على تفضيلاتك ونمط حياتك وإيقاعك اليومي',
    slide4Title: 'دليل الخدمات',
    slide4Subtitle:
      'استكشفي جميع أساليب العناية — من العلاجات السريعة إلى طقوس السبا العميقة والمجددة',
    slide5Title: 'بطاقة الخدمة',
    slide5Subtitle:
      'تم تصميم كل خدمة كطقس عناية متكامل بعناية اطّلعي على الوصف والنتائج المتوقعة وآراء العملاء قبل الاختيار',
    slide6Title: 'دليل الأخصائيات',
    slide6Subtitle:
      'نعرض فقط الأخصائيات المتوافقات مع أسلوب العناية الذي اخترته جميع الأخصائيات من النساء، تم اختيارهن بعناية لاحترافيتهن وذوقهن وجودتهن العالية',
    slide7Title: 'بطاقة الأخصائية',
    slide7Subtitle:
      'تعرّفي على أسلوب عمل الأخصائية، استعرضي النماذج، اقرئي التقييمات، واختاري الوقت المناسب لزيارتك',
  },
  makeBook: {
    title: 'احجز أول موعد لك الآن',
    subtitle: 'يمكنك اختيار خدمة واحدة أو عدة خدمات',
    book: 'كتاب',
  },
  startAuth: {
    title: 'مرحبًا بك في شي نيل كونسيرج',
    subtitle:
      'جميع الأقسام الأساسية في متناول يدك دائمًا — فقط اختاري ما تحتاجينه في اللحظة الحالية',
    continue: 'يكمل',
    skip: 'تخطي',
  },
  signUp: {
    signUp: 'تسجيل الدخول',
    createAccountCaption:
      'أنشئ حسابًا في أقل من دقيقة واستمتع بالحجز السهل، والرعاية ذات الأولوية، والعروض الحصرية',
    enterFullName: 'أدخل اسمك الكامل',
    createAccount: 'أنشئ حسابًا',
    iAgree: 'أوافق على معالجة بياناتي الشخصية',
    or: 'أو',
    alreadyRegistered: 'مسجلة بالفعل؟',
    login: 'تسجيل الدخول',
    consentRequired: 'موافقتك مطلوبة للمتابعة',
    chooseWhichInformation: 'اختر المعلومات التي ستستخدمها لتسجيل الدخول',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    enterPhone: 'أدخل رقم هاتفك',
    enterEmail: 'أدخل عنوان بريدك الإلكتروني',
    getCode: 'احصل على رمز التأكيد',
    pleaseReviewHighlightedFields: 'يرجى مراجعة الحقول المميزة وحاول مرة أخرى',
    verificationCodeTitle: 'رمز التحقق',
    verificationCodeCaption:
      'تم إرسال رمز إلى جهة الاتصال المختارة. يرجى إدخاله أدناه',
    enterVerificationCode: 'أدخل رمز التحقق',
    confirm: 'تأكيد',
    resendCodeIn: 'إعادة إرسال الرمز في',
    createPasswordTitle: 'أنشئ كلمة مرور',
    createPasswordCaption:
      'يرجى إنشاء كلمة مرور قوية لتسجيل الدخول إلى حسابك الشخصي',
    createPassword: 'أنشئ كلمة مرور',
    repeatPassword: 'كرر كلمة المرور',
    completeRegistration: 'أكمل التسجيل',
    errorPassword: 'هذه الكلمة المرور لا تلبي المعايير المطلوبة',
    passwordRules: '8 أحرف، 1 رقم، 1 رمز !&؟',
  },
  login: {
    loginTitle: 'دخول',
    loginSubtitle: 'مرحبًا بعودتك، نحن سعداء لرؤيتك مرة أخرى',
    phoneOrEmail: 'الهاتف أو البريد الإلكتروني',
    password: 'كلمة المرور',
    forgotPassword: 'نسيتِ كلمة المرور؟',
    login: 'دخول',
    or: 'أو',
    dontHaveAccount: 'ليس لديك حساب؟',
    register: 'يسجل',
    errorLogin:
      'لم نتمكن من تسجيل دخولك. يرجى التحقق من بريدك الإلكتروني وكلمة المرور والمحاولة مرة أخرى',
  },
  resetPassword: {
    title: 'إعادة تعيين كلمة المرور الخاصة بك',
    subtitle: 'سنساعدك في استعادة الوصول إلى حسابك',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    confirmPhone: 'أكد رقم هاتفك',
    confirmEmail: '.تأكيد عنوان البريد الإلكتروني',
    resetPassword: 'إعادة تعيين كلمة المرور',
    iRememberPassword: 'تذكرت كلمة المرور',
    createAccount: 'إنشاء حساب',
    tryLoginAgain: 'حاول تسجيل الدخول مرة أخرى',
  },
  confirmContact:{
    phoneTitle:'أكد رقم هاتفك',
    phoneSubtitle:'لقد أرسلنا رمز التحقق إلى رقم هاتفك',
    emailTitle:'',
    emailSubtitle:'',
    enterCode:'أدخل رمز التحقق',
    completeLogin:'أكمل تسجيل الدخول',
    resendCodeIn:'أعد إرسال الرمز في',
  },
};
