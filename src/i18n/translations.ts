import { AppLanguage } from '../types';

export const APP_NAME = 'HelpMeRead';
export const APP_NAMES: Record<AppLanguage, string> = {
  vi: 'ĐọcGiùmTôi',
  en: 'HelpMeRead',
};

export interface Translations {
  appName: string;
  htmlTitle: string;
  brandSubtitle: string;
  langSwitchAria: string;
  langViButton: string;
  langEnButton: string;
  langViAria: string;
  langEnAria: string;
  assistantNoticeHeading: string;
  closeNoticeTitle: string;
  topBar: {
    decreaseFont: string;
    increaseFont: string;
    fontSizeLabel: string;
    soundOnTitle: string;
    soundOffTitle: string;
    soundOnAria: string;
    soundOffAria: string;
    soundOnDesktop: string;
    soundOffDesktop: string;
    soundOnMobile: string;
    soundOffMobile: string;
  };
  nav: {
    camera: string;
    history: string;
    settings: string;
    navAria: string;
  };
  scanner: {
    multiSideExpiredNotice: string;
    multiSideBannerTitle: string;
    multiSideBannerDescPrefix: string;
    multiSideAutoReset: (seconds: number) => string;
    multiSideCancel: string;
    topInstruction: string;
    pillFlipSide: string;
    pillFrameItem: string;
    autoFlashToast: string;
    cameraStartingTitle: string;
    cameraStartingDesc: string;
    cameraErrUnsupportedTitle: string;
    cameraErrUnsupportedDesc: string;
    cameraErrUnsupportedHint: string;
    cameraErrDeniedTitle: string;
    cameraErrDeniedDesc: string;
    cameraErrDeniedHint: string;
    cameraErrNotFoundTitle: string;
    cameraErrNotFoundDesc: string;
    cameraErrNotFoundHint: string;
    cameraErrBusyTitle: string;
    cameraErrBusyDesc: string;
    cameraErrBusyHint: string;
    cameraErrUnknownTitle: string;
    cameraErrUnknownDesc: string;
    cameraErrUnknownHint: string;
    cameraFallbackTitleDenied: string;
    cameraFallbackTitleDefault: string;
    cameraFallbackDesc: string;
    unlockHintPrefix: string;
    unlockHintBold: string;
    unlockHintSuffix: string;
    nativeCameraBtn: string;
    retryCameraBtn: string;
    flashOnTitle: string;
    flashOffTitle: string;
    flashOnAria: string;
    flashOffAria: string;
    flipCameraTitle: string;
    flipCameraAria: string;
    loadingTitleSecondSide: string;
    loadingTitleDefault: string;
    loadingSubnote: string;
    loadingStepComparing: (name: string) => string;
    loadingStepSending: string;
    loadingStepScanning: string;
    loadingStepPreparing: string;
    loadingStepRetryingNet: string;
    loadingStepRetryingServer: string;
    loadingStepFinishing: string;
    loadingStepSearch: (query: string) => string;
    errorNetwork: string;
    errorIdentify: string;
    errorGeneral: string;
    errorHighDemand: string;
    errorInvalidFile: string;
    errorNotFoundSearch: string;
    errorSearchFailed: string;
    defaultProductName: string;
    captureBtnSecondSide: string;
    captureBtnPrimary: string;
    captureBtnSubSecondSide: (name: string) => string;
    captureBtnSubPrimary: string;
    uploadPhotoBtn: string;
    typeNameBtn: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchSubmitBtn: string;
    sampleHeading: string;
    sampleBadgeFlip: string;
    sampleBadgeSingle: string;
    sampleBadgeMismatch: string;
    sampleBadgeExpired: string;
    sampleBadgeValid: string;
    sampleBadgeUnclear: string;
  };
  result: {
    statusPersonal: string;
    statusPackaging: string;
    savedBadge: string;
    statusMismatch: string;
    statusMismatchBadge: string;
    statusSingleMed: string;
    statusSingleFood: string;
    statusSingleBadge: string;
    statusUnclear: string;
    statusNotFound: string;
    statusRetakeBadge: string;
    capturedAlt: string;
    justCapturedBadge: string;
    thumbSuccessPersonal: string;
    thumbSuccessItem: string;
    thumbMismatch: string;
    thumbSecondSide: string;
    thumbSingleMed: string;
    thumbSingleFood: string;
    thumbUnclear: string;
    thumbNotFound: string;
    mismatchTitle: string;
    mismatchDesc: string;
    seePackagingTitle: string;
    secondSideTitle: string;
    seePackagingDesc: string;
    secondSideDesc: string;
    singleMedTitle: string;
    singleMedDescBefore: string;
    singleMedDescStrong: string;
    singleMedDescAfter: string;
    singleFoodTitle: string;
    singleFoodDesc: string;
    expBadgeExpired: string;
    expBadgeValid: string;
    expBadgeUnclear: string;
    expHeadingUnclear: string;
    expHeadingExpiredPrefix: string;
    expHeadingValidPrefix: string;
    expSubExpired: string;
    expSubUnclear: string;
    listenExpBtn: string;
    mfgPrefix: string;
    shelfLifePrefix: string;
    afterOpeningLabel: string;
    catMedicine: string;
    catPersonal: string;
    catConsumer: string;
    purposePersonal: string;
    purposeMain: string;
    usageMedHeading: string;
    usageOtherHeading: string;
    safetyAlertHeading: string;
    speechPreviewHeading: string;
    voiceControlLabel: string;
    voiceSpeakingTitle: string;
    voiceReplayTitle: string;
    stopReadingBtn: string;
    replayBtn: string;
    hideScript: string;
    showScript: string;
    btnFlipSeePackaging: string;
    btnFlipStandard: string;
    btnFlipSeePackagingSub: string;
    btnFlipStandardSub: string;
    btnScanNextAlt: string;
    btnScanNextAltSub: string;
    btnRetryClearer: string;
    btnScanNextOther: string;
    btnScanNext: string;
    btnScanNextSub: string;
    fallbackUnclearSpeech: string;
    fallbackSingleMedUsage: string;
    fallbackSingleFoodUsage: string;
    fallbackMismatchUsage: string;
    fallbackMedUsage: string;
    fallbackPersonalUsage: string;
    fallbackOtherUsage: string;
    speechExpiredPrefix: (date: string) => string;
    speechValidSuffix: (date: string) => string;
    speechUnclearSuffix: string;
    onlyHsdExpired: (name: string, date: string) => string;
    onlyHsdValidCalc: (mfg: string, shelf: string, exp: string) => string;
    onlyHsdValid: (exp: string) => string;
    onlyHsdUnclear: string;
  };
  history: {
    title: string;
    countLabel: (n: number) => string;
    subtitle: string;
    clearAllBtn: string;
    confirmTitle: string;
    confirmBody: string;
    confirmNote: string;
    cancelBtn: string;
    confirmDeleteBtn: string;
    emptyTitle: string;
    emptyBody: string;
    defaultProductName: string;
    defaultPurpose: string;
    validShort: string;
    unclearShort: string;
    badgeMed: string;
    badgeItem: string;
    stopBtn: string;
    replayBtn: string;
    deleteTitle: string;
    deleteAria: string;
    fallbackSpeech: (name: string, exp?: string, usage?: string) => string;
  };
  settings: {
    title: string;
    subtitle: string;
    cameraTitle: string;
    permGranted: string;
    permDenied: string;
    permPending: string;
    cameraDesc: string;
    camErrDenied: string;
    camErrNotFound: string;
    camErrUnknown: string;
    camHowToUnlockTitle: string;
    camStep1: string;
    camStep2: string;
    camStep3: string;
    camReadyText: string;
    camActivatingBtn: string;
    camAllowBtn: string;
    speedTitle: string;
    speedDesc: string;
    speedSlow: string;
    speedSlowDesc: string;
    speedNormal: string;
    speedNormalDesc: string;
    speedFast: string;
    speedFastDesc: string;
    testVoiceBtn: string;
    spokenIntro: string;
    fontTitle: string;
    fontDesc: string;
    fontMedium: string;
    fontLarge: string;
    fontVeryLarge: string;
    fontExtraLarge: string;
    fontPreviewLabel: string;
    fontPreviewSample: string;
    autoReadTitle: string;
    autoReadDesc: string;
    autoReadAriaOn: string;
    autoReadAriaOff: string;
    aboutText: string;
  };
  voiceName: string;
}

export const TRANSLATIONS: Record<AppLanguage, Translations> = {
  vi: {
    appName: 'ĐọcGiùmTôi',
    htmlTitle: 'ĐọcGiùmTôi - Trợ lý đọc vỏ thuốc cho người cao tuổi',
    brandSubtitle: 'Trợ lý đọc chữ & đồ dùng cho Bác',
    langSwitchAria: 'Chọn ngôn ngữ hiển thị và giọng đọc',
    langViButton: 'Tiếng Việt',
    langEnButton: 'English',
    langViAria: 'Chuyển sang Tiếng Việt',
    langEnAria: 'Switch to English',
    assistantNoticeHeading: 'Lưu ý từ trợ lý:',
    closeNoticeTitle: 'Đóng thông báo',
    topBar: {
      decreaseFont: 'Giảm cỡ chữ',
      increaseFont: 'Tăng cỡ chữ',
      fontSizeLabel: 'Cỡ chữ',
      soundOnTitle: 'Âm thanh: Đang bật (bấm để tắt)',
      soundOffTitle: 'Âm thanh: Đang tắt (bấm để bật)',
      soundOnAria: 'Âm thanh: Đang bật',
      soundOffAria: 'Âm thanh: Đang tắt',
      soundOnDesktop: 'Âm thanh: Bật',
      soundOffDesktop: 'Âm thanh: Tắt',
      soundOnMobile: 'Âm thanh',
      soundOffMobile: 'Tắt âm',
    },
    nav: {
      camera: 'Máy ảnh',
      history: 'Lịch sử',
      settings: 'Cài đặt',
      navAria: 'Điều hướng chính',
    },
    scanner: {
      multiSideExpiredNotice: 'Đã quá 45 giây chờ chụp mặt sau. Trợ lý đã đặt lại về chế độ chụp ban đầu ạ.',
      multiSideBannerTitle: 'Đang chụp mặt 2: Tìm hạn sử dụng',
      multiSideBannerDescPrefix: 'Mặt sau hoặc đáy của:',
      multiSideAutoReset: (seconds) => `Tự động trở về màn hình chính sau ${seconds} giây nếu không chụp.`,
      multiSideCancel: 'Hủy',
      topInstruction: 'Chụp hình để đọc thông tin & hạn sử dụng',
      pillFlipSide: 'Lật mặt sau / đáy soi HSD',
      pillFrameItem: 'Đặt vật dụng vào khung hình',
      autoFlashToast: 'Đã tự động bật đèn Flash để đọc rõ hơn ạ',
      cameraStartingTitle: 'Đang mở máy ảnh...',
      cameraStartingDesc: 'Bác chờ trợ lý trong giây lát ạ',
      cameraErrUnsupportedTitle: 'Trình duyệt chưa hỗ trợ camera web trực tiếp',
      cameraErrUnsupportedDesc: 'Môi trường trình duyệt hiện tại đang hạn chế luồng camera trực tiếp.',
      cameraErrUnsupportedHint: 'Bác hãy bấm nút "Máy ảnh điện thoại" bên dưới để chụp và đọc nhãn ngay ạ.',
      cameraErrDeniedTitle: 'Trình duyệt đang chặn quyền máy ảnh',
      cameraErrDeniedDesc: 'Ứng dụng chưa được cấp quyền dùng camera.',
      cameraErrDeniedHint: 'Bác bấm vào biểu tượng 🔒 hoặc 📷 ở thanh địa chỉ, chọn "Cho phép" rồi bấm thử lại ạ.',
      cameraErrNotFoundTitle: 'Không tìm thấy thiết bị máy ảnh',
      cameraErrNotFoundDesc: 'Thiết bị hiện tại không có camera hoặc webcam.',
      cameraErrNotFoundHint: 'Bác có thể bấm "Máy ảnh điện thoại" hoặc "Tải ảnh từ máy" bên dưới ạ.',
      cameraErrBusyTitle: 'Máy ảnh đang bận',
      cameraErrBusyDesc: 'Máy ảnh đang được ứng dụng khác sử dụng.',
      cameraErrBusyHint: 'Bác vui lòng tắt các ứng dụng đang dùng camera rồi bấm "Thử lại" ạ.',
      cameraErrUnknownTitle: 'Chưa khởi động được máy ảnh',
      cameraErrUnknownDesc: 'Có thể do hạn chế bảo mật hoặc thiết bị chưa sẵn sàng.',
      cameraErrUnknownHint: 'Bác bấm "Máy ảnh điện thoại" bên dưới để chụp và đọc nhãn ngay ạ.',
      cameraFallbackTitleDenied: 'Trình duyệt chặn máy ảnh',
      cameraFallbackTitleDefault: 'Chưa bật được máy ảnh',
      cameraFallbackDesc: 'Bác bấm nút cam để mở máy ảnh điện thoại chụp ngay ạ.',
      unlockHintPrefix: 'Bấm ổ khóa 🔒 trên thanh địa chỉ > Chọn ',
      unlockHintBold: '"Cho phép"',
      unlockHintSuffix: ' máy ảnh ạ.',
      nativeCameraBtn: 'Máy ảnh điện thoại',
      retryCameraBtn: 'Thử lại',
      flashOnTitle: 'Đang bật Flash (chạm để tắt)',
      flashOffTitle: 'Đang tắt Flash (chạm để bật)',
      flashOnAria: 'Tắt đèn Flash',
      flashOffAria: 'Bật đèn Flash',
      flipCameraTitle: 'Đổi camera trước/sau',
      flipCameraAria: 'Đổi camera trước hoặc sau',
      loadingTitleSecondSide: 'Đang quét mặt sau & HSD',
      loadingTitleDefault: 'Đang đọc nhãn bao bì & HSD',
      loadingSubnote: 'Bác chờ cháu một chút ạ, cháu đang tìm hạn sử dụng và kiểm tra cho Bác...',
      loadingStepComparing: (name) => `Đang đối chiếu mặt sau với "${name}" và tìm HSD...`,
      loadingStepSending: 'Đang gửi hình ảnh nhãn bao bì đến trợ lý AI...',
      loadingStepScanning: 'Đang quét đọc chữ và tìm kiếm hạn sử dụng...',
      loadingStepPreparing: 'Đang đối chiếu thông tin và chuẩn bị giọng đọc...',
      loadingStepRetryingNet: 'Đang thử kết nối lại cho Bác...',
      loadingStepRetryingServer: 'Máy chủ đang kết nối lại, Bác đợi thêm vài giây ạ...',
      loadingStepFinishing: 'Đang hoàn tất thông tin cho Bác...',
      loadingStepSearch: (query) => `Đang tra cứu thông tin và hạn dùng "${query}"...`,
      errorNetwork: 'Đường truyền mạng bị gián đoạn. Bác vui lòng bấm chụp lại giúp cháu ạ.',
      errorIdentify: 'Không thể nhận diện được vỏ sản phẩm. Bác vui lòng thử chụp lại rõ nét hơn ạ.',
      errorGeneral: 'Lỗi khi đọc sản phẩm. Xin Bác chụp lại nơi đủ ánh sáng ạ.',
      errorHighDemand: 'Máy chủ đang có nhiều người cùng tra cứu. Bác vui lòng đợi vài giây rồi bấm "Thử lại" ạ.',
      errorInvalidFile: 'Tệp này không phải hình ảnh. Bác vui lòng chọn ảnh JPG, PNG hoặc WebP ạ.',
      errorNotFoundSearch: 'Không tìm thấy sản phẩm.',
      errorSearchFailed: 'Lỗi khi tra cứu sản phẩm.',
      defaultProductName: 'Sản phẩm',
      captureBtnSecondSide: 'Chụp mặt sau / đáy',
      captureBtnPrimary: 'Ấn để chụp',
      captureBtnSubSecondSide: (name) => `Đối chiếu với ${name} & đọc HSD`,
      captureBtnSubPrimary: 'Đọc tên, công dụng & hạn sử dụng',
      uploadPhotoBtn: 'Tải ảnh từ máy',
      typeNameBtn: 'Gõ tên tay',
      searchLabel: 'Nhập tên thuốc, thực phẩm hoặc sản phẩm Bác cần hỏi:',
      searchPlaceholder: 'Ví dụ: Dầu gội Sunsilk, Amlodipine, Sữa TH True Milk...',
      searchSubmitBtn: 'Tra cứu',
      sampleHeading: 'Hoặc chọn sản phẩm mẫu để thử ngay:',
      sampleBadgeFlip: 'Lật mặt sau',
      sampleBadgeSingle: 'Gói lẻ',
      sampleBadgeMismatch: 'Khác mặt 1',
      sampleBadgeExpired: 'Hết hạn',
      sampleBadgeValid: 'Còn hạn',
      sampleBadgeUnclear: 'Mờ HSD',
    },
    result: {
      statusPersonal: 'Đã nhận diện đồ vật',
      statusPackaging: 'Đã nhận diện nhãn bao bì',
      savedBadge: 'Đã lưu vào tủ',
      statusMismatch: 'Chụp nhầm sản phẩm khác',
      statusMismatchBadge: 'Khác mặt 1',
      statusSingleMed: 'Vỉ thuốc xé lẻ (không HSD)',
      statusSingleFood: 'Gói bóc lẻ từ hộp lớn',
      statusSingleBadge: 'Không in HSD lẻ',
      statusUnclear: 'Ảnh bị mờ / lóa sáng',
      statusNotFound: 'Chưa tìm thấy vật phẩm',
      statusRetakeBadge: 'Cần chụp lại',
      capturedAlt: 'Hình ảnh đồ vật',
      justCapturedBadge: 'Ảnh vừa chụp',
      thumbSuccessPersonal: 'Đã nhận diện chính xác đồ vật cá nhân của Bác.',
      thumbSuccessItem: 'Đã đọc chính xác nhãn mác và hạn sử dụng cho Bác.',
      thumbMismatch: 'Hình như Bác đang chụp một sản phẩm khác. Bác kiểm tra lại đúng hộp lúc nãy để cháu đọc lại ạ!',
      thumbSecondSide: 'Đã thấy tên sản phẩm! Nhưng mặt này chưa có hạn dùng. Bác lật mặt sau rồi chụp lại giúp cháu ạ.',
      thumbSingleMed: 'Vỉ thuốc xé lẻ không có hạn dùng. Bác xem lưu ý an toàn bên dưới ạ!',
      thumbSingleFood: 'Đây là gói lẻ không có hạn dùng trên vỏ. Bác xem hộp lớn giúp cháu ạ.',
      thumbUnclear: 'Ảnh chụp bị lóa hoặc mờ nét do run tay. Bác bấm chụp lại giúp cháu ạ.',
      thumbNotFound: 'Chưa nhận diện được đồ vật. Bác để đồ vật lại gần camera và chụp lại giúp cháu ạ.',
      mismatchTitle: 'Chụp nhầm hộp khác',
      mismatchDesc: 'Khác với mặt trước lúc nãy. Bác lấy đúng hộp và chụp lại ạ!',
      seePackagingTitle: 'Bao bì ghi: Xem trên bao bì',
      secondSideTitle: 'Chưa thấy hạn dùng trên mặt này',
      seePackagingDesc: 'Bác lật mặt đáy, nắp hộp hoặc viền mép rồi bấm chụp tiếp ở dưới ạ!',
      secondSideDesc: 'Bác lật mặt sau hoặc mặt đáy rồi bấm chụp tiếp ở dưới ạ!',
      singleMedTitle: 'Vỉ xé lẻ: Không có HSD',
      singleMedDescBefore: 'Không rõ ngày mua thì ',
      singleMedDescStrong: 'tuyệt đối không uống',
      singleMedDescAfter: ' Bác ạ!',
      singleFoodTitle: 'Gói lẻ: Không ghi HSD',
      singleFoodDesc: 'Nếu hộp mua đã lâu hoặc có mùi lạ, Bác không nên ăn ạ!',
      expBadgeExpired: '⛔ Hết hạn sử dụng',
      expBadgeValid: '✅ Còn hạn dùng',
      expBadgeUnclear: '⚠️ Chưa rõ hạn dùng',
      expHeadingUnclear: 'Chưa rõ hạn dùng',
      expHeadingExpiredPrefix: 'Hết hạn:',
      expHeadingValidPrefix: 'HSD:',
      expSubExpired: 'Tuyệt đối không dùng nữa ạ!',
      expSubUnclear: 'Bác nhờ con cháu xem lại nhãn giúp ạ!',
      listenExpBtn: 'Nghe hạn dùng',
      mfgPrefix: 'NSX:',
      shelfLifePrefix: 'Thời hạn:',
      afterOpeningLabel: 'Sau khi mở nắp:',
      catMedicine: '💊 Thuốc & dược phẩm y tế',
      catPersonal: '🏠 Đồ gia dụng / cá nhân',
      catConsumer: '🧴 Hàng tiêu dùng / thực phẩm',
      purposePersonal: 'Công dụng đồ vật',
      purposeMain: 'Công dụng chính',
      usageMedHeading: 'Hướng dẫn dùng thuốc',
      usageOtherHeading: 'Mẹo sử dụng & lưu ý',
      safetyAlertHeading: 'Cảnh báo an toàn',
      speechPreviewHeading: 'Lời trợ lý đọc cho Bác:',
      voiceControlLabel: 'Giọng nói trợ lý',
      voiceSpeakingTitle: 'Đang đọc cho Bác nghe...',
      voiceReplayTitle: 'Bấm để nghe lại từ đầu',
      stopReadingBtn: '⏸ Dừng đọc',
      replayBtn: '🔄 Nghe lại',
      hideScript: 'Ẩn lời thoại chi tiết',
      showScript: 'Xem toàn bộ lời đọc của trợ lý',
      btnFlipSeePackaging: '📸 Lật đáy / nắp hộp (tìm HSD)',
      btnFlipStandard: '📸 Lật hộp & chụp mặt sau (tìm HSD)',
      btnFlipSeePackagingSub: 'Chụp mặt đáy, nắp hộp hoặc viền mép có in ngày tháng',
      btnFlipStandardSub: 'Giữ nguyên sản phẩm này để đối chiếu tìm ngày hết hạn',
      btnScanNextAlt: '📸 Chụp món tiếp theo (đổi đồ khác)',
      btnScanNextAltSub: 'Bỏ qua mặt sau và chuyển sang quét đồ vật mới',
      btnRetryClearer: '📸 Chụp lại món này rõ hơn',
      btnScanNextOther: '📸 Chụp món tiếp theo (đồ khác)',
      btnScanNext: '📸 Chụp món tiếp theo',
      btnScanNextSub: 'Bấm vào đây để quét đồ vật hoặc sản phẩm tiếp theo',
      fallbackUnclearSpeech: 'Ảnh chụp chưa rõ nét, Bác bấm chụp lại giúp cháu ạ.',
      fallbackSingleMedUsage: 'Nếu Bác không nhớ rõ ngày mua, Bác tuyệt đối không nên uống liều thuốc này để đảm bảo an toàn ạ.',
      fallbackSingleFoodUsage: 'Nếu vỏ hộp lớn mua đã lâu hoặc bánh có dấu hiệu bị hỏng, Bác không nên ăn để đảm bảo sức khỏe ạ.',
      fallbackMismatchUsage: 'Bác vui lòng lấy đúng sản phẩm lúc nãy và chụp lại mặt sau ạ.',
      fallbackMedUsage: 'Bác dùng theo đơn thuốc của bác sĩ hoặc hướng dẫn trên bao bì ạ.',
      fallbackPersonalUsage: 'Bác nhớ cất gọn gàng vào nơi quen thuộc để dễ tìm khi cần ạ!',
      fallbackOtherUsage: 'Bảo quản nơi khô ráo thoáng mát và sử dụng theo hướng dẫn ạ.',
      speechExpiredPrefix: (date) =>
        `Cảnh báo: Sản phẩm này đã hết hạn sử dụng ${date ? `từ ngày ${date}` : ''}. Bác tuyệt đối không được dùng nữa ạ!`,
      speechValidSuffix: (date) => `Hạn sử dụng đến ngày ${date} Bác ạ.`,
      speechUnclearSuffix: 'Chưa thấy rõ hạn dùng, Bác nhờ con cháu xem lại giúp ạ.',
      onlyHsdExpired: (name, date) =>
        `Dạ Bác ơi! Sản phẩm ${name} đã hết hạn sử dụng ${date ? `từ ngày ${date}` : ''}. Bác tuyệt đối không được dùng nữa để bảo vệ sức khỏe ạ!`,
      onlyHsdValidCalc: (mfg, shelf, exp) =>
        `Dạ sản phẩm này sản xuất ngày ${mfg}, hạn dùng ${shelf}, dùng tốt đến ngày ${exp} Bác ạ!`,
      onlyHsdValid: (exp) => `Dạ thưa Bác! Sản phẩm còn hạn sử dụng đến ngày ${exp} ạ.`,
      onlyHsdUnclear: 'Dạ thưa Bác! Chưa thấy rõ hạn sử dụng trên mặt này, Bác nhờ con cháu xem lại giúp ạ.',
    },
    history: {
      title: 'Tủ đồ đã đọc',
      countLabel: (n) => `${n} món`,
      subtitle: 'Danh sách thuốc & đồ dùng Bác đã nhờ trợ lý đọc',
      clearAllBtn: 'Xóa hết',
      confirmTitle: 'Xóa hết lịch sử?',
      confirmBody: 'Bác có chắc chắn muốn xóa toàn bộ lịch sử các món đồ đã đọc không ạ?',
      confirmNote: 'Dữ liệu sau khi xóa sẽ không thể phục hồi lại được',
      cancelBtn: 'Không, giữ lại',
      confirmDeleteBtn: 'Xóa hết',
      emptyTitle: 'Chưa có lịch sử đọc nhãn',
      emptyBody: 'Mỗi khi Bác chụp hoặc tra cứu một vỏ thuốc hay sản phẩm mới, thông tin và hạn sử dụng sẽ tự động được lưu lại tại đây để Bác nghe lại bất cứ lúc nào ạ.',
      defaultProductName: 'Sản phẩm đã quét',
      defaultPurpose: 'Đã đọc thông tin nhãn',
      validShort: 'Còn HSD',
      unclearShort: 'Không rõ HSD',
      badgeMed: '💊 Thuốc',
      badgeItem: '🧴 Đồ dùng',
      stopBtn: '⏸ Dừng đọc',
      replayBtn: '🔊 Nghe lại',
      deleteTitle: 'Xóa khỏi lịch sử',
      deleteAria: 'Xóa mục này khỏi lịch sử',
      fallbackSpeech: (name, exp, usage) =>
        `Dạ đây là ${name} ạ. ${exp ? `Hạn sử dụng: ${exp}. ` : ''}${usage || ''}`,
    },
    settings: {
      title: 'Cài đặt trợ lý',
      subtitle: 'Cấp quyền máy ảnh, chỉnh cỡ chữ và tốc độ đọc sao cho Bác dễ dùng nhất',
      cameraTitle: 'Quyền máy ảnh',
      permGranted: 'Đã cấp quyền',
      permDenied: 'Bị từ chối',
      permPending: 'Chưa cấp quyền',
      cameraDesc: 'Máy ảnh giúp Bác chụp và đọc thông tin trên vỏ thuốc.',
      camErrDenied: 'Quyền máy ảnh đang bị từ chối hoặc bị trình duyệt chặn.',
      camErrNotFound: 'Không tìm thấy thiết bị máy ảnh trên máy này.',
      camErrUnknown: 'Không thể mở máy ảnh. Vui lòng kiểm tra lại quyền truy cập.',
      camHowToUnlockTitle: 'Cách mở lại quyền nếu bị chặn trên trình duyệt:',
      camStep1: '1. Bấm vào biểu tượng ổ khóa 🔒 hoặc biểu tượng camera 📷 trên thanh địa chỉ web.',
      camStep2: '2. Chọn "Quyền trang web" (Site settings) hoặc tìm mục "Máy ảnh".',
      camStep3: '3. Đổi sang "Cho phép" (Allow) rồi bấm nút màu cam bên dưới để thử lại.',
      camReadyText: 'Máy ảnh đã sẵn sàng hoạt động',
      camActivatingBtn: 'Đang kích hoạt máy ảnh...',
      camAllowBtn: 'Cho phép mở máy ảnh',
      speedTitle: 'Tốc độ giọng đọc',
      speedDesc: 'Giọng đọc Tiếng Việt rõ ràng. Chọn tốc độ đọc phù hợp với tai của Bác:',
      speedSlow: '🐢 Chậm (0.75x)',
      speedSlowDesc: 'Rất chậm, rõ từng chữ',
      speedNormal: '🚶 Vừa (1.0x)',
      speedNormalDesc: 'Chuẩn, dễ nghe (khuyên dùng)',
      speedFast: '⚡ Nhanh (1.25x)',
      speedFastDesc: 'Tiết kiệm thời gian',
      testVoiceBtn: 'Bấm nghe thử giọng đọc',
      spokenIntro: 'Dạ thưa Bác! Cháu là trợ lý ĐọcGiùmTôi. Cháu luôn sẵn sàng đọc to rõ ràng tên thuốc, công dụng, cách dùng và hạn sử dụng giúp Bác ạ.',
      fontTitle: 'Cỡ chữ hiển thị',
      fontDesc: 'Chọn kích cỡ chữ phù hợp nhất với mắt của Bác:',
      fontMedium: 'Vừa',
      fontLarge: 'Lớn',
      fontVeryLarge: 'Rất lớn',
      fontExtraLarge: 'Cực đại',
      fontPreviewLabel: 'Xem trước cỡ chữ hiện tại:',
      fontPreviewSample: '"Amlodipine 5mg - Uống 1 viên sau khi ăn sáng"',
      autoReadTitle: 'Tự động đọc to',
      autoReadDesc: 'Tự động đọc hướng dẫn thuốc ngay sau khi chụp xong',
      autoReadAriaOn: 'Tắt tự động đọc to',
      autoReadAriaOff: 'Bật tự động đọc to',
      aboutText: 'ĐọcGiùmTôi được thiết kế với tình yêu thương dành cho ông bà, cha mẹ Việt Nam.',
    },
    voiceName: 'Giọng đọc Tiếng Việt chuẩn',
  },
  en: {
    appName: 'HelpMeRead',
    htmlTitle: 'HelpMeRead - Voice & camera label reader',
    brandSubtitle: 'Large-print & voice label reader',
    langSwitchAria: 'Choose display and voice language',
    langViButton: 'Tiếng Việt',
    langEnButton: 'English',
    langViAria: 'Chuyển sang Tiếng Việt',
    langEnAria: 'Switch to English',
    assistantNoticeHeading: 'Notice from assistant:',
    closeNoticeTitle: 'Dismiss notice',
    topBar: {
      decreaseFont: 'Decrease text size',
      increaseFont: 'Increase text size',
      fontSizeLabel: 'Text size',
      soundOnTitle: 'Sound: On (tap to mute)',
      soundOffTitle: 'Sound: Off (tap to unmute)',
      soundOnAria: 'Sound is on',
      soundOffAria: 'Sound is off',
      soundOnDesktop: 'Sound: On',
      soundOffDesktop: 'Sound: Off',
      soundOnMobile: 'Sound on',
      soundOffMobile: 'Muted',
    },
    nav: {
      camera: 'Camera',
      history: 'History',
      settings: 'Settings',
      navAria: 'Main navigation',
    },
    scanner: {
      multiSideExpiredNotice: 'The 45-second wait for the back side ended. Reset back to normal scan mode.',
      multiSideBannerTitle: 'Scanning side 2: Find expiry date',
      multiSideBannerDescPrefix: 'Back or bottom of:',
      multiSideAutoReset: (seconds) => `Automatically returns to normal mode in ${seconds} seconds if no photo is taken.`,
      multiSideCancel: 'Cancel',
      topInstruction: 'Take a photo to read label & expiry date',
      pillFlipSide: 'Flip to back / bottom for expiry',
      pillFrameItem: 'Place item inside frame',
      autoFlashToast: 'Flash turned on automatically for a clearer read',
      cameraStartingTitle: 'Opening camera...',
      cameraStartingDesc: 'Please wait a moment',
      cameraErrUnsupportedTitle: 'Live web camera is not supported here',
      cameraErrUnsupportedDesc: 'This browser restricts live webcam streaming.',
      cameraErrUnsupportedHint: 'Tap "Phone camera" below to take a photo and read the label right away.',
      cameraErrDeniedTitle: 'Camera permission is blocked',
      cameraErrDeniedDesc: 'This app does not have permission to use the camera yet.',
      cameraErrDeniedHint: 'Tap the 🔒 or 📷 icon in the browser address bar, select "Allow" for camera, then try again.',
      cameraErrNotFoundTitle: 'No camera device found',
      cameraErrNotFoundDesc: 'This device or computer does not have a camera available.',
      cameraErrNotFoundHint: 'You can tap "Phone camera" or "Upload photo" below.',
      cameraErrBusyTitle: 'Camera is busy',
      cameraErrBusyDesc: 'Another app is currently using the camera.',
      cameraErrBusyHint: 'Please close other apps using the camera and tap "Try again".',
      cameraErrUnknownTitle: 'Could not start live camera',
      cameraErrUnknownDesc: 'Browser security settings or device readiness may be blocking it.',
      cameraErrUnknownHint: 'Tap "Phone camera" below to snap a photo and read the label right away.',
      cameraFallbackTitleDenied: 'Camera blocked by browser',
      cameraFallbackTitleDefault: 'Camera unavailable',
      cameraFallbackDesc: 'Tap the orange button to open your phone camera.',
      unlockHintPrefix: 'Tap the 🔒 lock icon in the address bar > Choose ',
      unlockHintBold: '"Allow"',
      unlockHintSuffix: ' for camera.',
      nativeCameraBtn: 'Phone camera',
      retryCameraBtn: 'Try again',
      flashOnTitle: 'Flash is on (tap to turn off)',
      flashOffTitle: 'Flash is off (tap to turn on)',
      flashOnAria: 'Turn flash off',
      flashOffAria: 'Turn flash on',
      flipCameraTitle: 'Switch front/back camera',
      flipCameraAria: 'Switch between front and back camera',
      loadingTitleSecondSide: 'Scanning back & expiry date',
      loadingTitleDefault: 'Reading label & expiry date',
      loadingSubnote: 'Please wait a moment while we check the expiry date and details...',
      loadingStepComparing: (name) => `Matching back side with "${name}" and finding expiry date...`,
      loadingStepSending: 'Sending label photo to assistant...',
      loadingStepScanning: 'Reading text and checking expiry date...',
      loadingStepPreparing: 'Reviewing details and preparing voice readout...',
      loadingStepRetryingNet: 'Reconnecting, please wait...',
      loadingStepRetryingServer: 'Server is reconnecting, please wait a few seconds...',
      loadingStepFinishing: 'Finishing up your result...',
      loadingStepSearch: (query) => `Looking up info and expiry details for "${query}"...`,
      errorNetwork: 'Connection was interrupted. Please take the photo again.',
      errorIdentify: 'Could not read the package clearly. Please take a sharper photo.',
      errorGeneral: 'Could not read the item. Please take another photo in good light.',
      errorHighDemand: 'The server is busy right now. Please wait a few seconds and try again.',
      errorInvalidFile: 'That file is not an image. Please choose a JPG, PNG, or WebP photo.',
      errorNotFoundSearch: 'Product not found.',
      errorSearchFailed: 'Could not look up that product.',
      defaultProductName: 'Product',
      captureBtnSecondSide: 'Capture back / bottom',
      captureBtnPrimary: 'Tap to capture',
      captureBtnSubSecondSide: (name) => `Compare with ${name} & read expiry`,
      captureBtnSubPrimary: 'Read label & expiry date aloud',
      uploadPhotoBtn: 'Upload photo',
      typeNameBtn: 'Type name',
      searchLabel: 'Enter the medicine, food, or product name:',
      searchPlaceholder: 'Example: Sunsilk shampoo, Amlodipine, Milk...',
      searchSubmitBtn: 'Search',
      sampleHeading: 'Or pick a sample item to try now:',
      sampleBadgeFlip: 'Flip side',
      sampleBadgeSingle: 'Single pack',
      sampleBadgeMismatch: 'Wrong box',
      sampleBadgeExpired: 'Expired',
      sampleBadgeValid: 'Valid',
      sampleBadgeUnclear: 'Unclear date',
    },
    result: {
      statusPersonal: 'Item identified',
      statusPackaging: 'Label read successfully',
      savedBadge: 'Saved',
      statusMismatch: 'Different product scanned',
      statusMismatchBadge: 'Wrong box',
      statusSingleMed: 'Single blister (no expiry)',
      statusSingleFood: 'Individual pack (no expiry)',
      statusSingleBadge: 'No date printed',
      statusUnclear: 'Blurry / glare photo',
      statusNotFound: 'No item detected',
      statusRetakeBadge: 'Retake',
      capturedAlt: 'Captured item photo',
      justCapturedBadge: 'Just captured',
      thumbSuccessPersonal: 'Personal item identified clearly.',
      thumbSuccessItem: 'Label details and expiry date read.',
      thumbMismatch: 'This looks like a different item. Please check the box from step 1 and scan again.',
      thumbSecondSide: 'Product name found! No expiry date on this side. Flip it over and scan again.',
      thumbSingleMed: 'Single pill strip with no expiry date. Please read the safety note below.',
      thumbSingleFood: 'Individual packet without a printed expiry date. Check the outer box.',
      thumbUnclear: 'Photo is blurry or has glare. Please hold steady and take it again.',
      thumbNotFound: 'No item found in the frame. Hold it closer to the camera and try again.',
      mismatchTitle: 'Wrong box scanned',
      mismatchDesc: 'This does not match the front side. Please scan the right box again.',
      seePackagingTitle: 'Label says: See packaging',
      secondSideTitle: 'No expiry date on this side',
      seePackagingDesc: 'Flip to the bottom, cap, or seam and tap capture below.',
      secondSideDesc: 'Flip to the back or bottom and tap capture below.',
      singleMedTitle: 'Single strip: No expiry date',
      singleMedDescBefore: 'If you are not sure when it was bought, ',
      singleMedDescStrong: 'do not take it',
      singleMedDescAfter: '.',
      singleFoodTitle: 'Single pack: No expiry date',
      singleFoodDesc: 'If the box is old or smells off, do not eat it.',
      expBadgeExpired: '⛔ Expired',
      expBadgeValid: '✅ Not expired',
      expBadgeUnclear: '⚠️ Date unclear',
      expHeadingUnclear: 'Expiry date unclear',
      expHeadingExpiredPrefix: 'Expired:',
      expHeadingValidPrefix: 'EXP:',
      expSubExpired: 'Do not use this item!',
      expSubUnclear: 'Please retake a clearer photo or ask family to check.',
      listenExpBtn: 'Hear expiry date',
      mfgPrefix: 'MFG:',
      shelfLifePrefix: 'Shelf life:',
      afterOpeningLabel: 'After opening:',
      catMedicine: '💊 Medicine & healthcare',
      catPersonal: '🏠 Household / personal item',
      catConsumer: '🧴 Food & consumer goods',
      purposePersonal: 'Item purpose',
      purposeMain: 'Main purpose',
      usageMedHeading: 'How to take / use',
      usageOtherHeading: 'Usage & care notes',
      safetyAlertHeading: 'Safety alert',
      speechPreviewHeading: 'Spoken summary:',
      voiceControlLabel: 'Voice assistant',
      voiceSpeakingTitle: 'Reading aloud...',
      voiceReplayTitle: 'Tap to replay',
      stopReadingBtn: '⏸ Stop reading',
      replayBtn: '🔄 Replay',
      hideScript: 'Hide full spoken text',
      showScript: 'Show full spoken text',
      btnFlipSeePackaging: '📸 Scan bottom / cap (find expiry)',
      btnFlipStandard: '📸 Flip & scan back side (find expiry)',
      btnFlipSeePackagingSub: 'Capture the bottom, cap, or seam where dates are stamped',
      btnFlipStandardSub: 'Keep this same item to check the expiry date',
      btnScanNextAlt: '📸 Scan another item',
      btnScanNextAltSub: 'Skip the back side and scan something new',
      btnRetryClearer: '📸 Retake a clearer photo',
      btnScanNextOther: '📸 Scan different item',
      btnScanNext: '📸 Scan next item',
      btnScanNextSub: 'Tap here to scan another medicine or product',
      fallbackUnclearSpeech: 'The photo is not clear enough. Please hold steady and take it again.',
      fallbackSingleMedUsage: 'If you do not remember when you bought this medicine, do not take it.',
      fallbackSingleFoodUsage: 'If the main box is old or the snack looks spoiled, do not eat it.',
      fallbackMismatchUsage: 'Please pick up the same product from before and scan its back side.',
      fallbackMedUsage: 'Follow your doctor prescription or the package directions.',
      fallbackPersonalUsage: 'Keep this item in a familiar spot so it is easy to find.',
      fallbackOtherUsage: 'Store in a cool, dry place and follow the label directions.',
      speechExpiredPrefix: (date) =>
        `Warning: This product expired ${date ? `on ${date}` : ''}. Do not use it.`,
      speechValidSuffix: (date) => `Expiry date is ${date}.`,
      speechUnclearSuffix: 'The expiry date is unclear. Please retake or ask someone to check.',
      onlyHsdExpired: (name, date) =>
        `Warning! ${name} expired ${date ? `on ${date}` : ''}. Please do not use it.`,
      onlyHsdValidCalc: (mfg, shelf, exp) =>
        `Manufactured on ${mfg}. Shelf life is ${shelf}, so it expires on ${exp}.`,
      onlyHsdValid: (exp) => `This product is good to use until ${exp}.`,
      onlyHsdUnclear: 'The expiry date is not clear on this side. Please ask someone to check or retake the photo.',
    },
    history: {
      title: 'Scanned items',
      countLabel: (n) => `${n} ${n === 1 ? 'item' : 'items'}`,
      subtitle: 'Medicines and items you asked HelpMeRead to read',
      clearAllBtn: 'Clear all',
      confirmTitle: 'Clear all history?',
      confirmBody: 'Are you sure you want to delete all scanned items from history?',
      confirmNote: 'Deleted items cannot be recovered',
      cancelBtn: 'No, keep it',
      confirmDeleteBtn: 'Clear all',
      emptyTitle: 'No scanned items yet',
      emptyBody: 'Every time you scan or search for a label, its details and expiry date are saved here so you can replay them anytime.',
      defaultProductName: 'Scanned item',
      defaultPurpose: 'Label information read',
      validShort: 'Valid',
      unclearShort: 'Date unclear',
      badgeMed: '💊 Medicine',
      badgeItem: '🧴 Item',
      stopBtn: '⏸ Stop',
      replayBtn: '🔊 Replay',
      deleteTitle: 'Delete from history',
      deleteAria: 'Delete this item from history',
      fallbackSpeech: (name, exp, usage) =>
        `This is ${name}. ${exp ? `Expiry date: ${exp}. ` : ''}${usage || ''}`,
    },
    settings: {
      title: 'Assistant settings',
      subtitle: 'Manage camera access, text size, and reading speed',
      cameraTitle: 'Camera permission',
      permGranted: 'Allowed',
      permDenied: 'Blocked',
      permPending: 'Not set',
      cameraDesc: 'Camera access lets HelpMeRead scan and read your labels.',
      camErrDenied: 'Camera permission is denied or blocked by the browser.',
      camErrNotFound: 'No camera device was found on this device.',
      camErrUnknown: 'Could not open the camera. Please check permissions.',
      camHowToUnlockTitle: 'How to allow camera access in your browser:',
      camStep1: '1. Tap the lock icon 🔒 or camera icon 📷 in the address bar.',
      camStep2: '2. Open "Site settings" or find "Camera".',
      camStep3: '3. Change it to "Allow", then tap the orange button below.',
      camReadyText: 'Camera is ready to use',
      camActivatingBtn: 'Starting camera...',
      camAllowBtn: 'Allow camera access',
      speedTitle: 'Voice reading speed',
      speedDesc: 'Clear English voice. Pick the speed that is easiest to hear:',
      speedSlow: '🐢 Slow (0.75x)',
      speedSlowDesc: 'Extra slow, very clear',
      speedNormal: '🚶 Normal (1.0x)',
      speedNormalDesc: 'Balanced (recommended)',
      speedFast: '⚡ Fast (1.25x)',
      speedFastDesc: 'Quick summary',
      testVoiceBtn: 'Test voice',
      spokenIntro: 'Hello! I am HelpMeRead. I am ready to read product names, expiry dates, and directions aloud for you.',
      fontTitle: 'Display text size',
      fontDesc: 'Choose the text size that is easiest to read:',
      fontMedium: 'Medium',
      fontLarge: 'Large',
      fontVeryLarge: 'Very large',
      fontExtraLarge: 'Extra large',
      fontPreviewLabel: 'Current text size preview:',
      fontPreviewSample: '"Amlodipine 5mg - Take 1 tablet after breakfast"',
      autoReadTitle: 'Auto-read aloud',
      autoReadDesc: 'Automatically read results aloud right after scanning',
      autoReadAriaOn: 'Turn off auto-read aloud',
      autoReadAriaOff: 'Turn on auto-read aloud',
      aboutText: 'HelpMeRead is designed to make reading labels simple, safe, and accessible for everyone.',
    },
    voiceName: 'English voice',
  },
};
