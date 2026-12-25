/*
  NỘI DUNG CV: bạn chỉ cần sửa file này.

  1. Tìm "[[" để thấy các chỗ cần điền. Thay cả cụm [[...]] bằng nội dung thật.
     Chỗ nào còn [[...]] sẽ được gạch chân nét đứt trên trang.
  2. { vi: "...", en: "..." } là nội dung hai ngôn ngữ. Nếu để trống en,
     trang tiếng Anh sẽ dùng tạm bản tiếng Việt.
  3. Không dùng mục nào thì xoá dòng đó. Danh sách rỗng [] sẽ tự ẩn cả mục.
  4. Lưu file rồi tải lại trang để xem.

  Trang có thể công khai: đừng ghi số CCCD, IP hay sơ đồ mạng công ty.
*/
window.CV = {
  name: "Đinh Hồng Phú",
  role: "IT Network & Security",
  // Bắt đầu đi làm: "năm-tháng". Chỗ {years} bên dưới tự đổi thành số năm tròn tính tới hôm nay.
  // Chưa ghi đúng tháng thì để tháng 12, số năm sẽ không bị tính dư.
  careerStart: "2018-12",
  summary: {
    vi: "Hơn {years} năm làm IT hệ thống tại tập đoàn sản xuất và doanh nghiệp bán lẻ đa chi nhánh. Thế mạnh là bảo mật mạng với Palo Alto và hạ tầng Cisco, từ thiết kế cho dự án mới đến vận hành đa site.",
    en: "Over {years} years in IT systems at a manufacturing group and a multi-site retail business. Strongest in network security with Palo Alto and Cisco infrastructure, from designing new sites to running many of them."
  },

  // Ảnh nằm cùng thư mục này. Để trống là không hiện ảnh.
  photo: "photo.jpg",

  // Tên file khi bấm Download. Khi trang ở trên mạng, PDF được dựng từ nội dung trang lúc bấm (pdf.js).
  // Hai file PDF cùng tên trong thư mục chỉ để dự phòng, dùng khi mở trang thẳng từ ổ đĩa hoặc không dựng được.
  // Để trống thì nút sẽ mở hộp thoại in.
  pdf: { vi: "DinhHongPhu-IT-NetworkSecurity.pdf", en: "DinhHongPhu-IT-NetworkSecurity-EN.pdf" },

  // Có thể thêm linkedin: "https://..." và github: "https://..."
  contact: {
    email: "dinhphu120@gmail.com",
    phone: "0767 321 277",
    zalo: "0767321277",
    birthday: { vi: "20/11/1998", en: "20 November 1998" },
    location: { vi: "1C34 ấp 5, xã Tân Vĩnh Lộc, Thành phố Hồ Chí Minh", en: "1C34, Hamlet 5, Tan Vinh Loc Commune, Ho Chi Minh City, Vietnam" }
  },

  // Ba mảng kỹ năng. Giữ nguyên id vì màu cáp và liên kết dựa vào đó.
  skills: [
    {
      id: "network",
      title: "Network & Security",
      summary: {
        vi: "Thiết kế và vận hành mạng đa site: firewall, core, access, VLAN và vùng bảo mật.",
        en: "Designs and runs multi-site networks: firewall, core, access, VLANs and security zones."
      },
      groups: [
        { name: { vi: "Tường lửa", en: "Firewalls" }, items: ["Palo Alto", "FortiGate", "WAF"] },
        { name: { vi: "Chính sách bảo mật", en: "Security policies" }, items: ["NAT", "App-ID", "URL Filtering", "IPS", "Captive portal"] },
        { name: "VPN", items: ["IPsec Site-to-Site", "GlobalProtect", "SSL VPN"] },
        { name: { vi: "Chuyển mạch Cisco", en: "Cisco switching" }, items: ["Catalyst", "VLAN / 802.1Q", "LACP", "STP", "StackWise"] },
        { name: { vi: "Quản lý tập trung và phản ứng sự cố", en: "Central management and response" }, items: ["Panorama", "Strata Cloud Manager", "Cortex XDR"] }
      ],
      example: {
        vi: "Xử lý định tuyến cho dải SSL VPN giữa nhiều chi nhánh.",
        en: "Fixed routing for SSL VPN ranges between several branches."
      }
    },
    {
      id: "sysadmin",
      title: "System Admin",
      summary: {
        vi: "Quản trị Windows Server, Active Directory và Hyper-V.",
        en: "Runs Windows Server, Active Directory and Hyper-V."
      },
      groups: [
        { name: { vi: "Máy chủ", en: "Servers" }, items: ["Windows Server", "DHCP", "File Server", "SQL Server Cluster"] },
        { name: { vi: "Tài khoản và Microsoft 365", en: "Identity and Microsoft 365" }, items: ["Active Directory", "Entra ID", "Cross-tenant", "License"] },
        { name: { vi: "Ảo hoá và cloud", en: "Virtualization and cloud" }, items: ["Hyper-V", "VMware", "Hybrid cloud"] },
        { name: { vi: "Sao lưu và khôi phục", en: "Backup and recovery" }, items: ["Veeam", { vi: "Lịch G-F-S", en: "GFS retention" }, { vi: "Khôi phục thử", en: "Test restores" }, { vi: "Cấu hình firewall", en: "Firewall configs" }] }
      ],
      example: {
        vi: "Ứng cứu sự cố trọng yếu trên SQL Server Failover Cluster.",
        en: "Handled a critical incident on a SQL Server Failover Cluster."
      }
    },
    {
      id: "helpdesk",
      title: "Helpdesk",
      summary: {
        vi: "Khởi đầu từ IT Support cho các nhà máy, sau đó điều hành đội IT ở các chi nhánh.",
        en: "Started in IT support for factories, then led IT staff across branches."
      },
      groups: [
        { name: { vi: "Hỗ trợ người dùng", en: "User support" }, items: ["Microsoft 365", "Teams / SharePoint", "SAP", "MFA / FIDO2"] },
        { name: { vi: "Phần cứng và thiết bị", en: "Hardware and devices" }, items: [{ vi: "Máy tính", en: "Computers" }, "Camera", { vi: "Tổng đài Grandstream", en: "Grandstream VoIP" }] },
        { name: { vi: "Quản lý thiết bị đầu cuối", en: "Endpoint management" }, items: ["Endpoint Central", { vi: "Bản vá", en: "Patching" }, { vi: "Rà soát mã độc", en: "Malware checks" }] },
        { name: { vi: "Đào tạo", en: "Training" }, items: [{ vi: "Người dùng mới và hiện tại", en: "New and existing users" }] }
      ],
      example: {
        vi: "Xử lý sự cố xác thực MFA/FIDO2 trên Microsoft 365 cho nhiều chi nhánh.",
        en: "Resolved MFA/FIDO2 sign-in issues on Microsoft 365 across several branches."
      }
    }
  ],

  // Công việc mới nhất để trên cùng. Chép cả khối { ... } để thêm công ty.
  experience: [
    {
      period: { vi: "2026 – nay", en: "2026 – present" },
      title: "IT Network & Security",
      company: { vi: "Công ty Cổ phần Nafoods Group", en: "Nafoods Group JSC" },
      points: [
        { vi: "Triển khai và cấu hình firewall Palo Alto, FortiGate và thiết bị mạng Cisco.", en: "Deploy and configure Palo Alto and FortiGate firewalls and Cisco network devices." },
        { vi: "Cấu hình security zone, interface, VLAN và định tuyến trên firewall.", en: "Configure security zones, interfaces, VLANs and routing on firewalls." },
        { vi: "Xây dựng chính sách truy cập, NAT, lọc web, kiểm soát ứng dụng và chống xâm nhập.", en: "Build access policies, NAT, web filtering, application control and intrusion prevention." },
        { vi: "Cấu hình VPN Site-to-Site và VPN truy cập từ xa; quản lý chứng chỉ số.", en: "Configure site-to-site and remote access VPN; manage digital certificates." },
        { vi: "Cấu hình SD-WAN giữa các chi nhánh và xác thực VPN qua Entra ID.", en: "Configure SD-WAN between branches and VPN authentication through Entra ID." },
        { vi: "Quản trị tập trung firewall của nhiều chi nhánh, cập nhật rule theo nhu cầu.", en: "Manage firewalls of multiple branches centrally and update rules as needed." },
        { vi: "Giám sát hệ thống mạng và xử lý sự cố.", en: "Monitor the network and resolve incidents." },
        { vi: "Triển khai hạ tầng mạng, Wi-Fi và thiết bị; giám sát thi công.", en: "Deploy network infrastructure, Wi-Fi and devices; supervise installation work." }
      ]
    },
    {
      period: "2025 – 2026",
      title: { vi: "IT Quản trị hệ thống", en: "IT System Administrator" },
      company: { vi: "Công ty CP Đầu tư Phát triển Sài Gòn Co.op (SCID)", en: "Saigon Co.op Investment Development JSC (SCID)" },
      points: [
        { vi: "Vận hành hạ tầng CNTT nhiều chi nhánh: mạng, firewall, Wi-Fi, camera và máy chủ.", en: "Ran IT infrastructure across branches: network, firewalls, Wi-Fi, cameras and servers." },
        { vi: "Quản trị firewall: chính sách bảo mật, theo dõi log và tối ưu định kỳ.", en: "Managed firewalls: security policies, log review and regular tuning." },
        { vi: "Quản trị Microsoft 365: tài khoản, license và xác thực người dùng.", en: "Administered Microsoft 365: accounts, licences and user authentication." },
        { vi: "Triển khai giải pháp bảo vệ website và quản lý tập trung thiết bị đầu cuối.", en: "Deployed website protection and central endpoint management." },
        { vi: "Xử lý sự cố máy chủ, cơ sở dữ liệu và VPN.", en: "Resolved server, database and VPN incidents." }
      ]
    },
    {
      period: "2022 – 2025",
      title: { vi: "Phó phòng IT", en: "Deputy Head of IT" },
      company: { vi: "Tập đoàn Nhựa Rạng Đông", en: "Rang Dong Plastics Group" },
      points: [
        { vi: "Điều hành đội ngũ IT và giám sát thi công hạ tầng mạng.", en: "Led IT staff and supervised network construction." },
        { vi: "Lập kế hoạch dự án, báo cáo tiến độ; kiểm tra máy chủ định kỳ.", en: "Planned projects, reported progress and checked servers regularly." },
        { vi: "Rà soát mã độc, bản vá và phần mềm trên máy người dùng.", en: "Checked user devices for malware, patches and software." },
        { vi: "Đào tạo người dùng; nghiên cứu và thử nghiệm công nghệ mới.", en: "Trained users; researched and tested new technology." }
      ]
    },
    {
      period: "2020 – 2022",
      title: { vi: "IT Quản trị hệ thống", en: "IT System Administrator" },
      company: { vi: "Tập đoàn Nhựa Rạng Đông", en: "Rang Dong Plastics Group" },
      points: [
        { vi: "Quản trị firewall và switch; vận hành LAN, Wi-Fi, camera.", en: "Managed firewalls and switches; ran LAN, Wi-Fi and cameras." },
        { vi: "Quản lý Windows Server và hệ thống sao lưu.", en: "Managed Windows Server and the backup system." },
        { vi: "Triển khai Office 365 cho người dùng.", en: "Rolled out Office 365 to users." },
        { vi: "Quản lý tổng đài nội bộ và viết phần mềm nội bộ.", en: "Managed the internal phone system and built in-house software." }
      ]
    },
    {
      period: "2018 – 2019",
      title: "IT Support",
      company: { vi: "Tập đoàn Nhựa Rạng Đông", en: "Rang Dong Plastics Group" },
      points: [
        { vi: "Quản lý tài khoản email, domain và quản trị mạng.", en: "Managed email and domain accounts; administered the network." },
        { vi: "Cài đặt, sửa chữa máy tính; bảo trì camera; hỗ trợ người dùng.", en: "Installed and repaired computers, maintained cameras and supported users." },
        { vi: "Sắp xếp hạ tầng CNTT theo 5S; quản lý website.", en: "Organised IT infrastructure to 5S standards; managed the website." }
      ]
    }
  ],

  // Dự án hoặc bài lab. link có thể để trống.
  projects: [
    {
      name: { vi: "Hạ tầng CNTT cho trung tâm thương mại mới", en: "IT infrastructure for a new shopping centre" },
      text: { vi: "Chủ trì thiết kế trọn gói: khảo sát, chọn thiết bị, tính năng lực firewall theo lưu lượng thực tế, quy hoạch VLAN và vùng bảo mật, lập hồ sơ trình Ban Tổng Giám đốc.", en: "Led the full design: site survey, equipment selection, firewall sizing from real traffic, VLAN and security zone planning, and the proposal to the board of management." }
    },
    {
      name: { vi: "Chuyển hệ thống từ on-premises lên cloud", en: "Moving from on-premises to the cloud" },
      text: { vi: "Đưa máy chủ ảo hoá lên hạ tầng cloud VMware, dùng Microsoft 365 / Entra ID và vận hành theo mô hình hybrid.", en: "Moved virtual servers to VMware cloud infrastructure, adopted Microsoft 365 / Entra ID and run the result as a hybrid setup." }
    },
    {
      name: "Veeam Backup & Replication",
      text: { vi: "Triển khai sao lưu cho Hyper-V và VMware theo chính sách G-F-S (bản ngày, tuần, tháng), giám sát job và định kỳ khôi phục thử.", en: "Set up backups for Hyper-V and VMware on a GFS policy (daily, weekly, monthly), with job monitoring and regular test restores." }
    },
    {
      name: { vi: "Công cụ Python viết cùng AI", en: "Python tools built with AI" },
      text: { vi: "Đăng bài WordPress qua REST API, xử lý dữ liệu Excel, trích xuất khối lượng từ bản vẽ AutoCAD/PDF.", en: "Publish WordPress posts through the REST API, process Excel data, extract quantities from AutoCAD/PDF drawings." }
    }
  ],

  certificates: [
    { name: "MCSE 2016", detail: "Nhất Nghệ, 2021" },
    { name: "MCSA 2016", detail: "Nhất Nghệ, 2019" },
    { name: { vi: "Quản lý cấp trung", en: "Middle Management" }, detail: { vi: "Đào tạo Doanh nhân PTI, 2022", en: "PTI, 2022" } }
  ],
  education: [
    { name: "Trường Cao đẳng Kinh tế – Kỹ thuật TP.HCM", detail: { vi: "Công nghệ thông tin, 2016 – 2018, loại Giỏi", en: "College diploma in Information Technology, 2016 – 2018, graded Very Good" } }
  ],
  languages: [
    { name: { vi: "Tiếng Anh", en: "English" }, detail: { vi: "Đọc hiểu tài liệu kỹ thuật", en: "Reads technical documentation" } }
  ],
  softSkills: [
    { name: { vi: "Quản lý dự án và nhà thầu", en: "Project and contractor management" } },
    { name: { vi: "Soạn văn bản trình ký", en: "Drafting documents for approval" } },
    { name: { vi: "Giao tiếp, đàm phán, thuyết trình", en: "Communication, negotiation, presenting" } },
    { name: { vi: "Giải quyết vấn đề", en: "Problem solving" } }
  ]
};
