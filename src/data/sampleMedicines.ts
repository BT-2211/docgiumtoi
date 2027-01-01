import { AppLanguage, MedicineAnalysisResult } from '../types';

export interface SampleMedicine {
  id: string;
  name: string;
  category: string;
  typeBadge: string;
  color: string;
  result: MedicineAnalysisResult;
}

export const SAMPLE_MEDICINES_VI: SampleMedicine[] = [
  {
    id: 'amlodipine',
    name: 'Thuốc Amlodipine 5mg',
    category: 'Thuốc Trị Huyết Áp',
    typeBadge: '💊 Thuốc',
    color: 'from-blue-600 to-indigo-700',
    result: {
      status: 'success',
      item_type: 'MEDICINE',
      item_name: 'Thuốc Amlodipine 5mg (Huyết áp)',
      item_category: 'MEDICINE',
      product_name: 'Thuốc Amlodipine 5mg (Huyết áp)',
      usage_summary: 'Thuốc hạ và ổn định huyết áp cho người cao tuổi',
      primary_purpose: 'Thuốc hạ và ổn định huyết áp cho người cao tuổi',
      primary_function: 'Thuốc hạ và ổn định huyết áp cho người cao tuổi',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'HSD: 15 tháng 10 năm 2027',
        mfg_date_text: 'NSX: 15 tháng 10 năm 2024',
        days_remaining_text: 'Còn hạn sử dụng',
        location_found: 'Dập nổi ở đuôi vỉ thuốc và in góc phải hộp',
      },
      usage_instructions: 'Mỗi ngày uống 1 lần, mỗi lần 1 viên sau khi ăn sáng no.',
      usage_instruction: 'Mỗi ngày uống 1 lần, mỗi lần 1 viên sau khi ăn sáng no.',
      how_to_use: 'Mỗi ngày uống 1 lần, mỗi lần 1 viên sau khi ăn sáng no.',
      safety_alert: 'Không uống khi bụng đói, tránh ăn bưởi chùm và uống đúng giờ mỗi ngày.',
      speech_script: 'Dạ thưa Bác! Đây là thuốc Amlodipine 5mg, dùng để hạ và ổn định huyết áp. Hạn sử dụng đến ngày 15 tháng 10 năm 2027. Ngày sản xuất là 15 tháng 10 năm 2024. Mỗi ngày Bác uống một viên vào buổi sáng sau khi ăn no ạ.'
    }
  },
  {
    id: 'wallet-item',
    name: 'Ví Tiền Da Bỏ Túi',
    category: 'Đồ Dùng Cá Nhân',
    typeBadge: '👛 Đồ Cá Nhân',
    color: 'from-amber-700 to-yellow-800',
    result: {
      status: 'success',
      item_type: 'PERSONAL_ITEM',
      item_name: 'Ví Tiền Da Bỏ Túi',
      item_category: 'PERSONAL_ITEM',
      product_name: 'Ví Tiền Da Bỏ Túi',
      usage_summary: 'Đồ dùng cá nhân để cất giữ tiền mặt và giấy tờ tùy thân',
      primary_purpose: 'Đồ dùng cá nhân để cất giữ tiền mặt và giấy tờ tùy thân',
      primary_function: 'Đồ dùng cá nhân để cất giữ tiền mặt và giấy tờ tùy thân',
      expiration_info: {
        status: 'NOT_APPLICABLE',
        expiry_date_text: 'Không áp dụng hạn dùng',
        days_remaining_text: 'Đồ dùng cá nhân',
      },
      usage_instructions: 'Bác nhớ cất ví vào túi áo hoặc kệ quen thuộc kẻo quên ạ!',
      usage_instruction: 'Bác nhớ cất ví vào túi áo hoặc kệ quen thuộc kẻo quên ạ!',
      how_to_use: 'Bác nhớ cất ví vào túi áo hoặc kệ quen thuộc kẻo quên ạ!',
      safety_alert: '',
      speech_script: 'Dạ thưa Bác! Đây là chiếc ví tiền da của Bác để đựng tiền và giấy tờ. Bác nhớ cất ví cẩn thận vào túi áo hoặc ngăn tủ quen thuộc kẻo quên ạ.'
    }
  },
  {
    id: 'key-item',
    name: 'Chùm Chìa Khóa Nhà',
    category: 'Đồ Dùng Cá Nhân',
    typeBadge: '🔑 Chìa Khóa',
    color: 'from-slate-700 to-zinc-900',
    result: {
      status: 'success',
      item_type: 'PERSONAL_ITEM',
      item_name: 'Chùm Chìa Khóa Cửa Nhà',
      item_category: 'PERSONAL_ITEM',
      product_name: 'Chùm Chìa Khóa Cửa Nhà',
      usage_summary: 'Chìa khóa mở cửa nhà và các phòng',
      primary_purpose: 'Chìa khóa mở cửa nhà và các phòng',
      primary_function: 'Chìa khóa mở cửa nhà và các phòng',
      expiration_info: {
        status: 'NOT_APPLICABLE',
        expiry_date_text: 'Không áp dụng hạn dùng',
        days_remaining_text: 'Đồ dùng cá nhân',
      },
      usage_instructions: 'Chìa khóa của Bác, Bác nhớ móc vào chỗ quen để khi cần dễ tìm ạ!',
      usage_instruction: 'Chìa khóa của Bác, Bác nhớ móc vào chỗ quen để khi cần dễ tìm ạ!',
      how_to_use: 'Chìa khóa của Bác, Bác nhớ móc vào chỗ quen để khi cần dễ tìm ạ!',
      safety_alert: '',
      speech_script: 'Dạ thưa Bác! Đây là chùm chìa khóa nhà của Bác. Bác nhớ treo chìa khóa vào móc cố định gần cửa ra vào để khi cần dễ tìm ạ.'
    }
  },
  {
    id: 'remote-appliance',
    name: 'Điều Khiển Điều Hòa (Gia Dụng)',
    category: 'Đồ Gia Dụng',
    typeBadge: '🏠 Gia Dụng',
    color: 'from-teal-700 to-emerald-900',
    result: {
      status: 'success',
      item_type: 'PERSONAL_ITEM',
      item_name: 'Điều Khiển Điều Hòa / Máy Lạnh',
      item_category: 'PERSONAL_ITEM',
      product_name: 'Điều Khiển Điều Hòa / Máy Lạnh',
      usage_summary: 'Thiết bị gia dụng dùng để bật tắt và điều chỉnh nhiệt độ điều hòa trong phòng',
      primary_purpose: 'Thiết bị gia dụng dùng để bật tắt và điều chỉnh nhiệt độ điều hòa trong phòng',
      primary_function: 'Thiết bị gia dụng dùng để bật tắt và điều chỉnh nhiệt độ điều hòa trong phòng',
      expiration_info: {
        status: 'NOT_APPLICABLE',
        expiry_date_text: 'Không áp dụng hạn dùng',
        days_remaining_text: 'Đồ gia dụng trong nhà',
      },
      usage_instructions: 'Bác bấm nút ON/OFF màu đỏ để bật tắt, nút mũi tên lên xuống để tăng giảm nhiệt độ ạ!',
      usage_instruction: 'Bác bấm nút ON/OFF màu đỏ để bật tắt, nút mũi tên lên xuống để tăng giảm nhiệt độ ạ!',
      how_to_use: 'Bác bấm nút ON/OFF màu đỏ để bật tắt, nút mũi tên lên xuống để tăng giảm nhiệt độ ạ!',
      safety_alert: '',
      speech_script: 'Dạ thưa Bác! Đây là chiếc điều khiển điều hòa trong phòng. Bác bấm nút màu đỏ để bật tắt máy và bấm nút mũi tên để điều chỉnh nhiệt độ mát mẻ ạ.'
    }
  },
  {
    id: 'eugica-box-front',
    name: 'Hộp Thuốc Eugica (Mặt Trước)',
    category: 'Mặt Trước Hộp - Thiếu HSD',
    typeBadge: '🔄 Cần Lật Mặt',
    color: 'from-blue-600 to-cyan-700',
    result: {
      status: 'need_second_side',
      item_type: 'MEDICINE',
      item_name: 'Thuốc Ho Viên Nang Eugica',
      item_category: 'MEDICINE',
      product_name: 'Thuốc Ho Viên Nang Eugica',
      usage_summary: 'Thuốc thảo dược hỗ trợ giảm ho, long đờm và đau rát họng',
      primary_purpose: 'Thuốc thảo dược hỗ trợ giảm ho, long đờm và đau rát họng',
      primary_function: 'Thuốc thảo dược hỗ trợ giảm ho, long đờm và đau rát họng',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Cần lật mặt sau / mặt đáy',
        days_remaining_text: 'Chưa thấy ngày HSD',
      },
      usage_instructions: 'Bác lật mặt sau hoặc mặt đáy của hộp rồi bấm chụp lại để xem hạn sử dụng ạ.',
      usage_instruction: 'Bác lật mặt sau hoặc mặt đáy của hộp rồi bấm chụp lại để xem hạn sử dụng ạ.',
      how_to_use: 'Bác lật mặt sau hoặc mặt đáy của hộp rồi bấm chụp lại để xem hạn sử dụng ạ.',
      safety_alert: '',
      speech_script: 'Cháu thấy Thuốc Ho Viên Nang Eugica rồi ạ! Nhưng mặt này chưa thấy hạn sử dụng. Bác lật mặt sau hoặc mặt đáy của hộp rồi bấm chụp lại giúp cháu ạ!'
    }
  },
  {
    id: 'chocopie-individual-pack',
    name: 'Gói Bánh Choco-pie Bóc Lẻ',
    category: 'Gói Bóc Lẻ Hộp Lớn',
    typeBadge: '🍪 Bánh Lẻ',
    color: 'from-amber-600 to-red-700',
    result: {
      status: 'individual_pack',
      item_type: 'CONSUMER_GOODS',
      item_name: 'Bánh Choco-pie Orion',
      item_category: 'CONSUMER_GOODS',
      product_name: 'Bánh Choco-pie Orion',
      usage_summary: 'Bánh sô-cô-la kem dẻo ăn nhẹ dinh dưỡng',
      primary_purpose: 'Bánh sô-cô-la kem dẻo ăn nhẹ dinh dưỡng',
      primary_function: 'Bánh sô-cô-la kem dẻo ăn nhẹ dinh dưỡng',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Gói bóc lẻ - Không ghi HSD',
        days_remaining_text: 'Cần xem vỏ hộp lớn',
      },
      usage_instructions: 'Nếu vỏ hộp lớn mua đã lâu hoặc bánh có dấu hiệu bị hỏng, Bác không nên ăn để đảm bảo sức khỏe ạ.',
      usage_instruction: 'Nếu vỏ hộp lớn mua đã lâu hoặc bánh có dấu hiệu bị hỏng, Bác không nên ăn để đảm bảo sức khỏe ạ.',
      how_to_use: 'Nếu vỏ hộp lớn mua đã lâu hoặc bánh có dấu hiệu bị hỏng, Bác không nên ăn để đảm bảo sức khỏe ạ.',
      safety_alert: 'LƯU Ý: Đây là gói lẻ không ghi hạn sử dụng trên vỏ.',
      speech_script: 'Dạ đây là gói lẻ nên không ghi hạn sử dụng trên vỏ ạ. Nếu vỏ hộp lớn mua đã lâu hoặc bánh có dấu hiệu bị hỏng, Bác không nên ăn để đảm bảo sức khỏe ạ.'
    }
  },
  {
    id: 'medicine-individual-strip',
    name: 'Vỉ Thuốc Xé Lẻ (Không HSD)',
    category: 'Vỉ Thuốc Xé Lẻ',
    typeBadge: '💊 Vỉ Thuốc Lẻ',
    color: 'from-red-600 to-rose-800',
    result: {
      status: 'individual_pack',
      item_type: 'MEDICINE',
      item_name: 'Vỉ Thuốc Panadol Xé Lẻ',
      item_category: 'MEDICINE',
      product_name: 'Vỉ Thuốc Panadol Xé Lẻ',
      usage_summary: 'Thuốc giảm đau hạ sốt cắt lẻ không có thông tin hạn dùng',
      primary_purpose: 'Thuốc giảm đau hạ sốt cắt lẻ không có thông tin hạn dùng',
      primary_function: 'Thuốc giảm đau hạ sốt cắt lẻ không có thông tin hạn dùng',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Vỉ thuốc xé lẻ - Không có HSD',
        days_remaining_text: 'Cảnh báo an toàn thuốc',
      },
      usage_instructions: 'Nếu Bác không nhớ rõ ngày mua, Bác tuyệt đối không nên uống liều thuốc này để đảm bảo an toàn ạ.',
      usage_instruction: 'Nếu Bác không nhớ rõ ngày mua, Bác tuyệt đối không nên uống liều thuốc này để đảm bảo an toàn ạ.',
      how_to_use: 'Nếu Bác không nhớ rõ ngày mua, Bác tuyệt đối không nên uống liều thuốc này để đảm bảo an toàn ạ.',
      safety_alert: 'Cảnh báo đỏ: Vỉ xé lẻ mất HSD. Tuyệt đối không uống nếu không rõ ngày mua!',
      speech_script: 'Bác ơi, đây là vỉ thuốc xé lẻ không có thông tin hạn sử dụng. Để đảm bảo an toàn, nếu Bác không nhớ rõ ngày mua, Bác tuyệt đối không nên uống liều thuốc này ạ!'
    }
  },
  {
    id: 'cross-mismatch-sample',
    name: 'Chụp Nhầm Sang Hộp Khác (Mặt 2)',
    category: 'Cảnh Báo Chụp Nhầm',
    typeBadge: '⚠️ Chụp Nhầm',
    color: 'from-red-700 to-orange-800',
    result: {
      status: 'cross_product_mismatch',
      item_type: 'CONSUMER_GOODS',
      item_name: 'Sản phẩm khác với mặt trước',
      item_category: 'CONSUMER_GOODS',
      product_name: 'Sản phẩm khác với mặt trước',
      is_cross_mismatch: true,
      usage_summary: 'Hình chụp không khớp với sản phẩm mặt trước lúc nãy',
      primary_purpose: 'Hình chụp không khớp với sản phẩm mặt trước lúc nãy',
      primary_function: 'Hình chụp không khớp với sản phẩm mặt trước lúc nãy',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Chụp nhầm sản phẩm khác',
        days_remaining_text: 'Vui lòng chụp lại đúng hộp',
      },
      usage_instructions: 'Bác vui lòng lấy đúng sản phẩm lúc nãy và chụp lại mặt sau ạ.',
      usage_instruction: 'Bác vui lòng lấy đúng sản phẩm lúc nãy và chụp lại mặt sau ạ.',
      how_to_use: 'Bác vui lòng lấy đúng sản phẩm lúc nãy và chụp lại mặt sau ạ.',
      safety_alert: 'Hình như Bác đang chụp một sản phẩm khác với mặt trước lúc nãy.',
      speech_script: 'Hình như Bác đang chụp một sản phẩm khác rồi ạ. Bác kiểm tra lại đúng hộp bánh lúc nãy để cháu đọc lại ạ!'
    }
  },
  {
    id: 'sunsilk-shampoo',
    name: 'Dầu gội Sunsilk Óng Mượt',
    category: 'Chăm Sóc Cá Nhân',
    typeBadge: '🧴 Đồ Dùng',
    color: 'from-pink-600 to-rose-700',
    result: {
      status: 'success',
      item_type: 'CONSUMER_GOODS',
      item_name: 'Dầu gội đầu Sunsilk Mềm Mượt Diệu Kỳ',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'Dầu gội đầu Sunsilk Mềm Mượt Diệu Kỳ',
      usage_summary: 'Dùng để gội đầu làm sạch tóc và da đầu',
      primary_purpose: 'Dùng để gội đầu làm sạch tóc và da đầu',
      primary_function: 'Dùng để gội đầu làm sạch tóc và da đầu',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'HSD: 18 tháng 8 năm 2026',
        mfg_date_text: 'NSX: 18 tháng 8 năm 2023',
        days_remaining_text: 'Còn hạn sử dụng',
        location_found: 'In ở mặt sau gần mã vạch',
      },
      usage_instructions: 'Làm ướt tóc, lấy một lượng vừa đủ xoa đều tạo bọt rồi xả sạch với nước.',
      usage_instruction: 'Làm ướt tóc, lấy một lượng vừa đủ xoa đều tạo bọt rồi xả sạch với nước.',
      how_to_use: 'Làm ướt tóc, lấy một lượng vừa đủ xoa đều tạo bọt rồi xả sạch với nước.',
      safety_alert: 'Chỉ dùng ngoài da, không được uống và tránh để dính vào mắt.',
      speech_script: 'Dạ thưa Bác! Đây là chai dầu gội đầu Sunsilk để gội đầu, không phải thuốc uống. Hạn sử dụng đến ngày 18 tháng 8 năm 2026. Bác thoa lên tóc ướt rồi xả sạch với nước ạ.'
    }
  },
  {
    id: 'expired-milk',
    name: 'Sữa Tươi Tiệt Trùng (Đã Hết Hạn)',
    category: 'Thực Phẩm & Đồ Uống',
    typeBadge: '🥛 Thực Phẩm',
    color: 'from-red-600 to-amber-700',
    result: {
      status: 'success',
      is_expired: true,
      item_type: 'CONSUMER_GOODS',
      item_name: 'Hộp Sữa Tươi Tiệt Trùng TH True Milk',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'Hộp Sữa Tươi Tiệt Trùng TH True Milk',
      usage_summary: 'Thực phẩm dinh dưỡng bổ sung canxi và năng lượng',
      primary_purpose: 'Thực phẩm dinh dưỡng bổ sung canxi và năng lượng',
      primary_function: 'Thực phẩm dinh dưỡng bổ sung canxi và năng lượng',
      expiration_info: {
        status: 'EXPIRED',
        expiry_date_text: 'HSD: 5 tháng 1 năm 2024 (ĐÃ HẾT HẠN)',
        mfg_date_text: 'NSX: 5 tháng 7 năm 2023',
        days_remaining_text: 'ĐÃ QUÁ HẠN',
        location_found: 'In phun trên nắp hộp sữa',
      },
      usage_instructions: 'Sản phẩm đã quá hạn sử dụng, tuyệt đối không được uống.',
      usage_instruction: 'Sản phẩm đã quá hạn sử dụng, tuyệt đối không được uống.',
      how_to_use: 'Sản phẩm đã quá hạn sử dụng, tuyệt đối không được uống.',
      safety_alert: 'Đã hết hạn! Bác tuyệt đối không được uống hộp sữa này.',
      speech_script: 'Dạ Bác ơi, cảnh báo: Hộp sữa tươi này đã hết hạn sử dụng từ ngày 5 tháng 1 năm 2024 rồi ạ! Bác tuyệt đối không được uống hộp này nữa ạ.'
    }
  },
  {
    id: 'panadol-extra',
    name: 'Panadol Extra Đỏ',
    category: 'Giảm Đau & Hạ Sốt',
    typeBadge: '💊 Thuốc',
    color: 'from-red-600 to-rose-700',
    result: {
      status: 'success',
      item_type: 'medicine',
      item_name: 'Thuốc Panadol Extra (Paracetamol + Caffeine)',
      item_category: 'MEDICINE',
      product_name: 'Thuốc Panadol Extra (Paracetamol + Caffeine)',
      usage_summary: 'Thuốc giảm đau nhức đầu, đau xương khớp và hạ sốt',
      primary_purpose: 'Thuốc giảm đau nhức đầu, đau xương khớp và hạ sốt',
      primary_function: 'Thuốc giảm đau nhức đầu, đau xương khớp và hạ sốt',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'HSD: tháng 12 năm 2026',
        mfg_date_text: 'NSX: tháng 12 năm 2023',
        days_remaining_text: 'Còn hạn sử dụng',
        location_found: 'Dập nhiệt trên mép vỉ thuốc',
      },
      usage_instructions: 'Uống 1 viên sau khi ăn no, mỗi lần uống cách nhau ít nhất 4 đến 6 tiếng.',
      usage_instruction: 'Uống 1 viên sau khi ăn no, mỗi lần uống cách nhau ít nhất 4 đến 6 tiếng.',
      how_to_use: 'Uống 1 viên sau khi ăn no, mỗi lần uống cách nhau ít nhất 4 đến 6 tiếng.',
      safety_alert: 'Không uống quá 4 viên trong 24 giờ. Tránh uống buổi tối muộn.',
      speech_script: 'Dạ thưa Bác! Đây là thuốc Panadol Extra đỏ giúp giảm đau và hạ sốt. Hạn sử dụng đến tháng 12 năm 2026. Khi đau nhức, Bác uống một viên sau khi ăn no ạ.'
    }
  },
  {
    id: 'fish-sauce',
    name: 'Nước Mắm Nam Ngư',
    category: 'Gia Vị Nhà Bếp',
    typeBadge: '🧂 Gia Vị',
    color: 'from-amber-600 to-orange-700',
    result: {
      status: 'success',
      item_type: 'food_or_consumer',
      item_name: 'Nước Mắm Đệ Nhị Nam Ngư',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'Nước Mắm Đệ Nhị Nam Ngư',
      usage_summary: 'Gia vị chấm hoặc nêm nếm khi nấu ăn',
      primary_purpose: 'Gia vị chấm hoặc nêm nếm khi nấu ăn',
      primary_function: 'Gia vị chấm hoặc nêm nếm khi nấu ăn',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'HSD: 12 tháng kể từ ngày mở nắp',
        mfg_date_text: 'NSX: tháng 10 năm 2025',
        days_remaining_text: 'Còn hạn dùng tốt',
        location_found: 'In laser trên cổ chai',
      },
      usage_instructions: 'Dùng trực tiếp làm nước chấm hoặc nêm một lượng vừa phải vào món ăn.',
      usage_instruction: 'Dùng trực tiếp làm nước chấm hoặc nêm một lượng vừa phải vào món ăn.',
      how_to_use: 'Dùng trực tiếp làm nước chấm hoặc nêm một lượng vừa phải vào món ăn.',
      safety_alert: 'Người cao huyết áp hoặc bệnh thận nên hạn chế ăn mặn.',
      speech_script: 'Dạ thưa Bác! Đây là chai nước mắm Nam Ngư. Ngày sản xuất là tháng 10 năm 2025, dùng tốt trong 12 tháng kể từ ngày mở nắp. Bác nêm vừa phải để giữ huyết áp ổn định ạ.'
    }
  },
  {
    id: 'faded-herb',
    name: 'Dầu Gió Xanh (Nhãn Mờ HSD)',
    category: 'Dầu Xoa Bóp Ngoài Da',
    typeBadge: '🧴 Đồ Dùng',
    color: 'from-emerald-600 to-teal-700',
    result: {
      status: 'success',
      item_type: 'food_or_consumer',
      item_name: 'Chai Dầu Gió Xanh Con Ó',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'Chai Dầu Gió Xanh Con Ó',
      usage_summary: 'Dầu xoa bóp ngoài da giảm đau bụng, cảm gió, nhức mỏi',
      primary_purpose: 'Dầu xoa bóp ngoài da giảm đau bụng, cảm gió, nhức mỏi',
      primary_function: 'Dầu xoa bóp ngoài da giảm đau bụng, cảm gió, nhức mỏi',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Không thấy rõ HSD',
        days_remaining_text: 'Cần người nhà xem giúp',
        location_found: 'Chữ dập dưới đáy chai bị trầy xước',
      },
      usage_instructions: 'Thoa một lượng nhỏ lên vùng da bị đau nhức, thái dương hoặc ngực.',
      usage_instruction: 'Thoa một lượng nhỏ lên vùng da bị đau nhức, thái dương hoặc ngực.',
      how_to_use: 'Thoa một lượng nhỏ lên vùng da bị đau nhức, thái dương hoặc ngực.',
      safety_alert: 'Không bôi lên vết thương hở, không được uống.',
      speech_script: 'Dạ thưa Bác! Đây là chai dầu gió xanh Con Ó dùng để xoa bóp ngoài da. Chữ hạn sử dụng dưới đáy chai bị mờ, Bác nhờ người nhà xem lại trước khi dùng ạ.'
    }
  }
];

export const SAMPLE_MEDICINES_EN: SampleMedicine[] = [
  {
    id: 'amlodipine',
    name: 'Amlodipine 5mg Tablets',
    category: 'Blood Pressure Medicine',
    typeBadge: '💊 Medicine',
    color: 'from-blue-600 to-indigo-700',
    result: {
      status: 'success',
      item_type: 'MEDICINE',
      item_name: 'Amlodipine 5mg (Blood Pressure)',
      item_category: 'MEDICINE',
      product_name: 'Amlodipine 5mg (Blood Pressure)',
      usage_summary: 'Lowers and stabilizes high blood pressure',
      primary_purpose: 'Lowers and stabilizes high blood pressure',
      primary_function: 'Lowers and stabilizes high blood pressure',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'EXP: 15 October 2027',
        mfg_date_text: 'MFG: 15 October 2024',
        days_remaining_text: 'Within expiry date',
        location_found: 'Embossed on blister tail and right side of box',
      },
      usage_instructions: 'Take 1 tablet once a day after breakfast.',
      usage_instruction: 'Take 1 tablet once a day after breakfast.',
      how_to_use: 'Take 1 tablet once a day after breakfast.',
      safety_alert: 'Do not take on an empty stomach. Avoid grapefruit and take at the same time daily.',
      speech_script: 'This is Amlodipine 5 milligrams, used to lower blood pressure. The expiry date is 15 October 2027. The manufacture date is 15 October 2024. Take one tablet every morning after breakfast.'
    }
  },
  {
    id: 'wallet-item',
    name: 'Leather Wallet',
    category: 'Personal Item',
    typeBadge: '👛 Personal',
    color: 'from-amber-700 to-yellow-800',
    result: {
      status: 'success',
      item_type: 'PERSONAL_ITEM',
      item_name: 'Leather Pocket Wallet',
      item_category: 'PERSONAL_ITEM',
      product_name: 'Leather Pocket Wallet',
      usage_summary: 'Personal item for holding cash and ID cards',
      primary_purpose: 'Personal item for holding cash and ID cards',
      primary_function: 'Personal item for holding cash and ID cards',
      expiration_info: {
        status: 'NOT_APPLICABLE',
        expiry_date_text: 'Not applicable',
        days_remaining_text: 'Personal item',
      },
      usage_instructions: 'Keep your wallet in a familiar pocket or drawer so it is easy to find.',
      usage_instruction: 'Keep your wallet in a familiar pocket or drawer so it is easy to find.',
      how_to_use: 'Keep your wallet in a familiar pocket or drawer so it is easy to find.',
      safety_alert: '',
      speech_script: 'This is your leather wallet for holding cash and cards. Keep it in a familiar pocket or drawer so you do not misplace it.'
    }
  },
  {
    id: 'key-item',
    name: 'House Keys',
    category: 'Personal Item',
    typeBadge: '🔑 Keys',
    color: 'from-slate-700 to-zinc-900',
    result: {
      status: 'success',
      item_type: 'PERSONAL_ITEM',
      item_name: 'House Keychain',
      item_category: 'PERSONAL_ITEM',
      product_name: 'House Keychain',
      usage_summary: 'Keys for opening the house door and rooms',
      primary_purpose: 'Keys for opening the house door and rooms',
      primary_function: 'Keys for opening the house door and rooms',
      expiration_info: {
        status: 'NOT_APPLICABLE',
        expiry_date_text: 'Not applicable',
        days_remaining_text: 'Personal item',
      },
      usage_instructions: 'Hang your keys on your usual hook near the door.',
      usage_instruction: 'Hang your keys on your usual hook near the door.',
      how_to_use: 'Hang your keys on your usual hook near the door.',
      safety_alert: '',
      speech_script: 'This is your set of house keys. Hang them on the usual hook near the door so they are easy to find.'
    }
  },
  {
    id: 'remote-appliance',
    name: 'Air Conditioner Remote',
    category: 'Household Item',
    typeBadge: '🏠 Household',
    color: 'from-teal-700 to-emerald-900',
    result: {
      status: 'success',
      item_type: 'PERSONAL_ITEM',
      item_name: 'Air Conditioner Remote Control',
      item_category: 'PERSONAL_ITEM',
      product_name: 'Air Conditioner Remote Control',
      usage_summary: 'Turns the air conditioner on or off and sets the temperature',
      primary_purpose: 'Turns the air conditioner on or off and sets the temperature',
      primary_function: 'Turns the air conditioner on or off and sets the temperature',
      expiration_info: {
        status: 'NOT_APPLICABLE',
        expiry_date_text: 'Not applicable',
        days_remaining_text: 'Household item',
      },
      usage_instructions: 'Press the red ON/OFF button for power and the arrow buttons to change temperature.',
      usage_instruction: 'Press the red ON/OFF button for power and the arrow buttons to change temperature.',
      how_to_use: 'Press the red ON/OFF button for power and the arrow buttons to change temperature.',
      safety_alert: '',
      speech_script: 'This is the air conditioner remote control. Press the red button to turn it on or off, and use the arrows to adjust the temperature.'
    }
  },
  {
    id: 'eugica-box-front',
    name: 'Eugica Cough Box (Front)',
    category: 'Front Side - No Date',
    typeBadge: '🔄 Flip side',
    color: 'from-blue-600 to-cyan-700',
    result: {
      status: 'need_second_side',
      item_type: 'MEDICINE',
      item_name: 'Eugica Herbal Cough Capsules',
      item_category: 'MEDICINE',
      product_name: 'Eugica Herbal Cough Capsules',
      usage_summary: 'Herbal capsules to relieve cough and sore throat',
      primary_purpose: 'Herbal capsules to relieve cough and sore throat',
      primary_function: 'Herbal capsules to relieve cough and sore throat',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Flip to back / bottom',
        days_remaining_text: 'No date on this side',
      },
      usage_instructions: 'Flip to the back or bottom of the box and take another photo to check the expiry date.',
      usage_instruction: 'Flip to the back or bottom of the box and take another photo to check the expiry date.',
      how_to_use: 'Flip to the back or bottom of the box and take another photo to check the expiry date.',
      safety_alert: '',
      speech_script: 'I found Eugica Herbal Cough Capsules, but there is no expiry date on this side. Please flip to the back or bottom and take another photo.'
    }
  },
  {
    id: 'chocopie-individual-pack',
    name: 'Single Choco-pie Packet',
    category: 'Individual Packet',
    typeBadge: '🍪 Single pack',
    color: 'from-amber-600 to-red-700',
    result: {
      status: 'individual_pack',
      item_type: 'CONSUMER_GOODS',
      item_name: 'Orion Choco-pie Snack',
      item_category: 'CONSUMER_GOODS',
      product_name: 'Orion Choco-pie Snack',
      usage_summary: 'Chocolate-coated marshmallow snack cake',
      primary_purpose: 'Chocolate-coated marshmallow snack cake',
      primary_function: 'Chocolate-coated marshmallow snack cake',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Single pack - No expiry date',
        days_remaining_text: 'Check outer box',
      },
      usage_instructions: 'If the main box was bought a long time ago or the snack smells off, do not eat it.',
      usage_instruction: 'If the main box was bought a long time ago or the snack smells off, do not eat it.',
      how_to_use: 'If the main box was bought a long time ago or the snack smells off, do not eat it.',
      safety_alert: 'Note: Single pack with no printed expiry date.',
      speech_script: 'This is an individual snack packet with no expiry date printed. If the main box is old or it smells off, please do not eat it.'
    }
  },
  {
    id: 'medicine-individual-strip',
    name: 'Single Pill Strip (No Expiry)',
    category: 'Cut Blister Strip',
    typeBadge: '💊 Single strip',
    color: 'from-red-600 to-rose-800',
    result: {
      status: 'individual_pack',
      item_type: 'MEDICINE',
      item_name: 'Cut Panadol Blister Strip',
      item_category: 'MEDICINE',
      product_name: 'Cut Panadol Blister Strip',
      usage_summary: 'Pain relief tablets without an expiry date printed on this piece',
      primary_purpose: 'Pain relief tablets without an expiry date printed on this piece',
      primary_function: 'Pain relief tablets without an expiry date printed on this piece',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Single strip - No expiry date',
        days_remaining_text: 'Medicine safety alert',
      },
      usage_instructions: 'If you do not remember when you bought this medicine, do not take it.',
      usage_instruction: 'If you do not remember when you bought this medicine, do not take it.',
      how_to_use: 'If you do not remember when you bought this medicine, do not take it.',
      safety_alert: 'Single strip with no expiry date. Do not take if unsure.',
      speech_script: 'This is a single medicine strip with no expiry date. For your safety, if you do not remember when you bought it, do not take it.'
    }
  },
  {
    id: 'cross-mismatch-sample',
    name: 'Wrong Box Scanned (Side 2)',
    category: 'Mismatch Warning',
    typeBadge: '⚠️ Wrong box',
    color: 'from-red-700 to-orange-800',
    result: {
      status: 'cross_product_mismatch',
      item_type: 'CONSUMER_GOODS',
      item_name: 'Different product from side 1',
      item_category: 'CONSUMER_GOODS',
      product_name: 'Different product from side 1',
      is_cross_mismatch: true,
      usage_summary: 'This photo does not match the product from the first scan',
      primary_purpose: 'This photo does not match the product from the first scan',
      primary_function: 'This photo does not match the product from the first scan',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Different product scanned',
        days_remaining_text: 'Scan original box',
      },
      usage_instructions: 'Please pick up the same item from step 1 and scan its back side.',
      usage_instruction: 'Please pick up the same item from step 1 and scan its back side.',
      how_to_use: 'Please pick up the same item from step 1 and scan its back side.',
      safety_alert: 'This looks like a different item from the first photo.',
      speech_script: 'This looks like a different product. Please check the original box from before and scan its back side again.'
    }
  },
  {
    id: 'sunsilk-shampoo',
    name: 'Sunsilk Shampoo',
    category: 'Personal Care',
    typeBadge: '🧴 Care',
    color: 'from-pink-600 to-rose-700',
    result: {
      status: 'success',
      item_type: 'CONSUMER_GOODS',
      item_name: 'Sunsilk Smooth & Manageable Shampoo',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'Sunsilk Smooth & Manageable Shampoo',
      usage_summary: 'Hair shampoo for cleansing hair and scalp',
      primary_purpose: 'Hair shampoo for cleansing hair and scalp',
      primary_function: 'Hair shampoo for cleansing hair and scalp',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'EXP: 18 August 2026',
        mfg_date_text: 'MFG: 18 August 2023',
        days_remaining_text: 'Within expiry date',
        location_found: 'Printed on the back near barcode',
      },
      usage_instructions: 'Wet hair, apply a small amount, lather gently, and rinse well.',
      usage_instruction: 'Wet hair, apply a small amount, lather gently, and rinse well.',
      how_to_use: 'Wet hair, apply a small amount, lather gently, and rinse well.',
      safety_alert: 'External use only. Do not swallow and avoid contact with eyes.',
      speech_script: 'This is Sunsilk shampoo for washing hair, not for drinking. The expiry date is 18 August 2026. The manufacture date is 18 August 2023. Apply to wet hair and rinse thoroughly.'
    }
  },
  {
    id: 'expired-milk',
    name: 'Fresh Milk (Expired)',
    category: 'Food & Drink',
    typeBadge: '🥛 Food',
    color: 'from-red-600 to-amber-700',
    result: {
      status: 'success',
      is_expired: true,
      item_type: 'CONSUMER_GOODS',
      item_name: 'TH True Milk Carton',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'TH True Milk Carton',
      usage_summary: 'Dairy milk drink rich in calcium',
      primary_purpose: 'Dairy milk drink rich in calcium',
      primary_function: 'Dairy milk drink rich in calcium',
      expiration_info: {
        status: 'EXPIRED',
        expiry_date_text: 'EXP: 5 January 2024 (expired)',
        mfg_date_text: 'MFG: 5 July 2023',
        days_remaining_text: 'Expired',
        location_found: 'Printed on top of the carton',
      },
      usage_instructions: 'This product is past its expiry date. Do not drink it.',
      usage_instruction: 'This product is past its expiry date. Do not drink it.',
      how_to_use: 'This product is past its expiry date. Do not drink it.',
      safety_alert: 'Expired! Do not drink this milk carton.',
      speech_script: 'Warning! This milk carton expired on 5 January 2024. The manufacture date was 5 July 2023. Please do not drink it.'
    }
  },
  {
    id: 'panadol-extra',
    name: 'Panadol Extra',
    category: 'Pain & Fever Relief',
    typeBadge: '💊 Medicine',
    color: 'from-red-600 to-rose-700',
    result: {
      status: 'success',
      item_type: 'medicine',
      item_name: 'Panadol Extra (Paracetamol + Caffeine)',
      item_category: 'MEDICINE',
      product_name: 'Panadol Extra (Paracetamol + Caffeine)',
      usage_summary: 'Relieves headache, body aches, and fever',
      primary_purpose: 'Relieves headache, body aches, and fever',
      primary_function: 'Relieves headache, body aches, and fever',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'EXP: December 2026',
        mfg_date_text: 'MFG: December 2023',
        days_remaining_text: 'Within expiry date',
        location_found: 'Stamped on the edge of the blister pack',
      },
      usage_instructions: 'Take 1 tablet after eating, at least 4 to 6 hours apart.',
      usage_instruction: 'Take 1 tablet after eating, at least 4 to 6 hours apart.',
      how_to_use: 'Take 1 tablet after eating, at least 4 to 6 hours apart.',
      safety_alert: 'Do not take more than 4 tablets in 24 hours. Avoid late at night.',
      speech_script: 'This is Panadol Extra for pain and fever relief. The expiry date is December 2026. The manufacture date is December 2023. Take one tablet after a meal.'
    }
  },
  {
    id: 'fish-sauce',
    name: 'Nam Ngu Fish Sauce',
    category: 'Cooking Condiment',
    typeBadge: '🧂 Pantry',
    color: 'from-amber-600 to-orange-700',
    result: {
      status: 'success',
      item_type: 'food_or_consumer',
      item_name: 'Nam Ngu Fish Sauce',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'Nam Ngu Fish Sauce',
      usage_summary: 'Savory seasoning and dipping sauce for cooking',
      primary_purpose: 'Savory seasoning and dipping sauce for cooking',
      primary_function: 'Savory seasoning and dipping sauce for cooking',
      expiration_info: {
        status: 'VALID',
        expiry_date_text: 'EXP: 12 months after opening',
        mfg_date_text: 'MFG: October 2025',
        days_remaining_text: 'Within expiry date',
        location_found: 'Laser printed on the bottle neck',
      },
      usage_instructions: 'Use in small amounts as a dipping sauce or cooking seasoning.',
      usage_instruction: 'Use in small amounts as a dipping sauce or cooking seasoning.',
      how_to_use: 'Use in small amounts as a dipping sauce or cooking seasoning.',
      safety_alert: 'Limit salt intake if you have high blood pressure or kidney issues.',
      speech_script: 'This is Nam Ngu fish sauce. The manufacture date is October 2025. Use within 12 months after opening. Use moderately if you watch your salt intake.'
    }
  },
  {
    id: 'faded-herb',
    name: 'Medicated Oil (Blurry Date)',
    category: 'Topical Balm',
    typeBadge: '🧴 Care',
    color: 'from-emerald-600 to-teal-700',
    result: {
      status: 'success',
      item_type: 'food_or_consumer',
      item_name: 'Eagle Brand Green Medicated Oil',
      item_category: 'HOUSEHOLD_GOOD',
      product_name: 'Eagle Brand Green Medicated Oil',
      usage_summary: 'Topical oil for soothing mild aches and cold symptoms',
      primary_purpose: 'Topical oil for soothing mild aches and cold symptoms',
      primary_function: 'Topical oil for soothing mild aches and cold symptoms',
      expiration_info: {
        status: 'UNCLEAR',
        expiry_date_text: 'Expiry date unclear',
        days_remaining_text: 'Needs closer photo',
        location_found: 'Text stamped on bottle base is scratched',
      },
      usage_instructions: 'Rub a small amount onto sore skin, temples, or chest.',
      usage_instruction: 'Rub a small amount onto sore skin, temples, or chest.',
      how_to_use: 'Rub a small amount onto sore skin, temples, or chest.',
      safety_alert: 'Do not apply to open wounds. Do not swallow.',
      speech_script: 'This is green medicated oil for external use only. The expiry date on the bottom is too blurry to read. Please ask someone to check before using it.'
    }
  }
];

export const SAMPLE_MEDICINES: SampleMedicine[] = SAMPLE_MEDICINES_VI;

export function getSampleMedicines(lang: AppLanguage): SampleMedicine[] {
  return lang === 'en' ? SAMPLE_MEDICINES_EN : SAMPLE_MEDICINES_VI;
}
