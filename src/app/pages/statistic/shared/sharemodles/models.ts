
export interface dataChartTabs{
    name1: string;
    name2: string;
    name3: string;
    name1En: string;
    name2En: string;
    name3En: string;
    count: number;
}

export interface dataTable{
    data: any;
}

export interface districtNames {
    name: string;
    id2: string;
    nameEn: string;
}
export interface wardNames {
    name: string;
    id3: string;
    nameEn: string;
    id2: string;
}

export const districtName: districtNames[] = [
    { name: "Thành phố Dĩ An", id2: "724", nameEn: "" },
    { name: "Huyện Dầu Tiếng", id2: "720", nameEn: "" },
    { name: "Thành phố Thuận An", id2: "725", nameEn: "" },
    { name: "Thị xã Bến Cát", id2: "721", nameEn: "" },
    { name: "Thành phố Thủ Dầu Một", id2: "718", nameEn: "" },
    { name: "Huyện Phú Giáo", id2: "722", nameEn: "" },
    { name: "Huyện Bắc Tân Uyên", id2: "726", nameEn: "" },
    { name: "Huyện Bàu Bàng", id2: "719", nameEn: "" },
    { name: "Thị xã Tân Uyên", id2: "723", nameEn: "" },
]

export const wardName: wardNames[] = [
    { name: "Xã Trừ Văn Thố", id2: "719", id3: "25816", nameEn: "" },
    { name: "Xã Cây Trường II", id2: "719", id3: "25819", nameEn: "" },
    { name: "Xã Định An", id2: "720", id3: "25789", nameEn: "" },
    { name: "Phường An Thạnh", id2: "725", id3: "25963", nameEn: "" },
    { name: "Phường Hiệp An", id2: "718", id3: "25768", nameEn: "" },
    { name: "Phường Tân Định", id2: "721", id3: "25852", nameEn: "" },
    { name: "Xã An Tây", id2: "721", id3: "25843", nameEn: "" },
    { name: "Xã Định Hiệp", id2: "720", id3: "25798", nameEn: "" },
    { name: "Xã Hưng Hòa", id2: "719", id3: "25831", nameEn: "" },
    { name: "Xã Phú An", id2: "721", id3: "25855", nameEn: "" },
    { name: "Xã An Sơn", id2: "725", id3: "25981", nameEn: "" },
    { name: "Phường Thái Hòa", id2: "723", id3: "25939", nameEn: "" },
    { name: "Phường An Phú", id2: "725", id3: "25975", nameEn: "" },
    { name: "Xã Thạnh Hội", id2: "723", id3: "25937", nameEn: "" },
    { name: "Phường Tân Bình", id2: "724", id3: "25945", nameEn: "" },
    { name: "Phường Hiệp Thành", id2: "718", id3: "25741", nameEn: "" },
    { name: "Xã Lai Hưng", id2: "719", id3: "25834", nameEn: "" },
    { name: "Phường Định Hoà", id2: "718", id3: "25759", nameEn: "" },
    { name: "Phường Bình Nhâm", id2: "725", id3: "25984", nameEn: "" },
    { name: "Phường Phú Mỹ", id2: "718", id3: "25762", nameEn: "" },
    { name: "Phường Vĩnh Phú", id2: "725", id3: "25990", nameEn: "" },
    { name: "Phường Hưng Định", id2: "725", id3: "25978", nameEn: "" },
    { name: "Phường Phú Lợi", id2: "718", id3: "25744", nameEn: "" },
    { name: "Phường Tân Hiệp", id2: "723", id3: "25920", nameEn: "" },
    { name: "Phường Bình Hòa", id2: "725", id3: "25987", nameEn: "" },
    { name: "Xã Phước Sang", id2: "722", id3: "25864", nameEn: "" },
    { name: "Phường Bình Chuẩn", id2: "725", id3: "25969", nameEn: "" },
    { name: "Phường Thuận Giao", id2: "725", id3: "25972", nameEn: "" },
    { name: "Phường Tân Phước Khánh", id2: "723", id3: "25891", nameEn: "" },
    { name: "Xã Thanh Tuyền", id2: "720", id3: "25810", nameEn: "" },
    { name: "Phường Tân Đông Hiệp", id2: "724", id3: "25948", nameEn: "" },
    { name: "Phường Phú Tân", id2: "718", id3: "25763", nameEn: "" },
    { name: "Phường Tân Vĩnh Hiệp", id2: "723", id3: "25933", nameEn: "" },
    { name: "Xã Bạch Đằng", id2: "723", id3: "25930", nameEn: "" },
    { name: "Phường Thạnh Phước", id2: "723", id3: "25936", nameEn: "" },
    { name: "Phường Dĩ An", id2: "724", id3: "25942", nameEn: "" },
    { name: "Phường Bình An", id2: "724", id3: "25951", nameEn: "" },
    { name: "Phường Hoà Phú", id2: "718", id3: "25760", nameEn: "" },
    { name: "Phường Khánh Bình", id2: "723", id3: "25921", nameEn: "" },
    { name: "Phường Chánh Mỹ", id2: "718", id3: "25774", nameEn: "" },
    { name: "Phường Bình Thắng", id2: "724", id3: "25954", nameEn: "" },
    { name: "Phường Tương Bình Hiệp", id2: "718", id3: "25771", nameEn: "" },
    { name: "Phường Tân An", id2: "718", id3: "25765", nameEn: "" },
    { name: "Phường Phú Thọ", id2: "718", id3: "25753", nameEn: "" },
    { name: "Phường Chánh Nghĩa", id2: "718", id3: "25756", nameEn: "" },
    { name: "Phường Phú Chánh", id2: "723", id3: "25924", nameEn: "" },
    { name: "Xã An Điền", id2: "721", id3: "25840", nameEn: "" },
    { name: "Xã Định Thành", id2: "720", id3: "25795", nameEn: "" },
    { name: "Phường Mỹ Phước", id2: "721", id3: "25813", nameEn: "" },
    { name: "Phường Phú Hòa", id2: "718", id3: "25750", nameEn: "" },
    { name: "Xã An Lập", id2: "720", id3: "25801", nameEn: "" },
    { name: "Phường Hòa Lợi", id2: "721", id3: "25849", nameEn: "" },
    { name: "Xã Đất Cuốc", id2: "726", id3: "25907", nameEn: "" },
    { name: "Xã Tân Hiệp", id2: "722", id3: "25873", nameEn: "" },
    { name: "Xã Long Hoà", id2: "720", id3: "25792", nameEn: "" },
    { name: "Phường Phú Cường", id2: "718", id3: "25747", nameEn: "" },
    { name: "Xã Tam Lập", id2: "722", id3: "25876", nameEn: "" },
    { name: "Xã An Long", id2: "722", id3: "25867", nameEn: "" },
    { name: "Xã Tân Lập", id2: "726", id3: "25903", nameEn: "" },
    { name: "Xã Minh Tân", id2: "720", id3: "25786", nameEn: "" },
    { name: "Thị trấn Tân Thành", id2: "726", id3: "25906", nameEn: "" },
    { name: "Phường Chánh Phú Hòa", id2: "721", id3: "25837", nameEn: "" },
    { name: "Xã Hiếu Liêm", id2: "726", id3: "25908", nameEn: "" },
    { name: "Xã Vĩnh Hoà", id2: "722", id3: "25882", nameEn: "" },
    { name: "Xã Long Tân", id2: "720", id3: "25804", nameEn: "" },
    { name: "Xã Minh Thạnh", id2: "720", id3: "25783", nameEn: "" },
    { name: "Phường Uyên Hưng", id2: "723", id3: "25888", nameEn: "" },
    { name: "Phường An Bình", id2: "724", id3: "25960", nameEn: "" },
    { name: "Thị trấn Dầu Tiếng", id2: "720", id3: "25777", nameEn: "" },
    { name: "Xã Tân Định", id2: "726", id3: "25894", nameEn: "" },
    { name: "Xã An Linh", id2: "722", id3: "25861", nameEn: "" },
    { name: "Xã Phước Hoà", id2: "722", id3: "25885", nameEn: "" },
    { name: "Phường Lái Thiêu", id2: "725", id3: "25966", nameEn: "" },
    { name: "Phường Thới Hòa", id2: "721", id3: "25846", nameEn: "" },
    { name: "Xã Bình Mỹ", id2: "726", id3: "25897", nameEn: "" },
    { name: "Xã Thanh An", id2: "720", id3: "25807", nameEn: "" },
    { name: "Thị trấn Phước Vĩnh", id2: "722", id3: "25858", nameEn: "" },
    { name: "Xã An Bình", id2: "722", id3: "25870", nameEn: "" },
    { name: "Xã Minh Hoà", id2: "720", id3: "25780", nameEn: "" },
    { name: "Thị trấn Lai Uyên", id2: "719", id3: "25822", nameEn: "" },
    { name: "Xã Lạc An", id2: "726", id3: "25909", nameEn: "" },
    { name: "Xã Tân Bình", id2: "726", id3: "25900", nameEn: "" },
    { name: "Xã Long Nguyên", id2: "719", id3: "25828", nameEn: "" },
    { name: "Xã Tân Hưng", id2: "719", id3: "25825", nameEn: "" },
    { name: "Xã An Thái", id2: "722", id3: "25865", nameEn: "" },
    { name: "Phường Vĩnh Tân", id2: "723", id3: "25912", nameEn: "" },
    { name: "Xã Tân Long", id2: "722", id3: "25879", nameEn: "" },
    { name: "Xã Thường Tân", id2: "726", id3: "25927", nameEn: "" },
    { name: "Phường Hội Nghĩa", id2: "723", id3: "25915", nameEn: "" },
    { name: "Xã Tân Mỹ", id2: "726", id3: "25918", nameEn: "" },
    { name: "Phường Đông Hòa", id2: "724", id3: "25957", nameEn: "" }
]