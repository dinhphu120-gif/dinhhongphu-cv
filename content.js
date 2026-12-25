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
  company: { vi: "Công ty Cổ phần Nafoods Group", en: "Nafoods Group JSC" },

  // Ảnh nằm cùng thư mục này. Để trống là không hiện ảnh.
  photo: "photo.jpg",

  // Có thể thêm linkedin: "https://..." và github: "https://..."
  contact: {
    email: "phudh@nafoods.com",
    phone: "0767 321 277",
    zalo: "0767321277",
    birthday: { vi: "20/11/1998", en: "20 November 1998" }
  },

  // Các mảng kỹ năng. Giữ nguyên id vì màu cáp và liên kết dựa vào đó.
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
        { name: { vi: "Tài khoản và Microsoft 365", en: "Identity and Microsoft 365" }, items: ["Active Directory", "Entra ID", "Cross-tenant", "License", "MFA / FIDO2"] },
        { name: { vi: "Ảo hoá và cloud", en: "Virtualization and cloud" }, items: ["Hyper-V", "VMware", "Hybrid cloud"] },
        { name: { vi: "Sao lưu và khôi phục", en: "Backup and recovery" }, items: ["Veeam", { vi: "Lịch G-F-S", en: "GFS retention" }, { vi: "Khôi phục thử", en: "Test restores" }, { vi: "Cấu hình firewall", en: "Firewall configs" }] },
        { name: { vi: "Quản lý thiết bị đầu cuối", en: "Endpoint management" }, items: ["Endpoint Central", { vi: "Bản vá", en: "Patching" }, { vi: "Rà soát mã độc", en: "Malware checks" }] }
      ],
      example: {
        vi: "Ứng cứu sự cố trọng yếu trên SQL Server Failover Cluster.",
        en: "Handled a critical incident on a SQL Server Failover Cluster."
      }
    }
  ],

  // Các công việc đã làm, gộp chung, không chia theo công ty hay thời gian.
  // id quyết định màu và hình thiết bị: network (firewall), sysadmin (máy chủ), team (máy trạm).
  experience: [
    {
      id: "network",
      title: { vi: "Firewall và VPN", en: "Firewalls and VPN" },
      jobs: [
        { name: "Palo Alto, FortiGate, Cisco", text: { vi: "Triển khai và cấu hình firewall, thiết bị mạng.", en: "Deploy and configure firewalls and network devices." } },
        { name: { vi: "Phân vùng mạng", en: "Network zones" }, text: { vi: "Cấu hình security zone, interface, VLAN, định tuyến và SD-WAN giữa các chi nhánh.", en: "Configure security zones, interfaces, VLANs, routing and SD-WAN between branches." } },
        { name: { vi: "Chính sách bảo mật", en: "Security policies" }, text: { vi: "Kiểm soát truy cập, NAT, lọc web, kiểm soát ứng dụng và chống xâm nhập.", en: "Access control, NAT, web filtering, application control and intrusion prevention." } },
        { name: "VPN", text: { vi: "Site-to-Site và truy cập từ xa, xác thực qua Entra ID; quản lý chứng chỉ số.", en: "Site-to-site and remote access with Entra ID authentication; digital certificates." } },
        { name: { vi: "Quản trị tập trung", en: "Central management" }, text: { vi: "Quản lý firewall của nhiều chi nhánh; giám sát hệ thống mạng và xử lý sự cố.", en: "Manage firewalls of multiple branches; monitor the network and resolve incidents." } }
      ]
    },
    {
      id: "sysadmin",
      title: { vi: "Hạ tầng và máy chủ", en: "Infrastructure and servers" },
      jobs: [
        { name: { vi: "Hạ tầng mạng", en: "Network infrastructure" }, text: { vi: "Triển khai và vận hành mạng, Wi-Fi, camera, tổng đài; giám sát thi công.", en: "Deploy and run networks, Wi-Fi, cameras and phone systems; supervise installation." } },
        { name: { vi: "Máy chủ và sao lưu", en: "Servers and backup" }, text: { vi: "Quản lý Windows Server, hệ thống sao lưu; xử lý sự cố máy chủ, cơ sở dữ liệu.", en: "Manage Windows Server and backups; resolve server and database incidents." } },
        { name: "Microsoft 365", text: { vi: "Quản trị tài khoản, license và xác thực MFA/FIDO2.", en: "Administer accounts, licences and MFA/FIDO2 authentication." } },
        { name: { vi: "Bảo vệ thiết bị và website", en: "Endpoint and website protection" }, text: { vi: "Quản lý tập trung thiết bị đầu cuối, rà soát mã độc và bản vá.", en: "Manage endpoints centrally, check for malware and patches." } }
      ]
    },
    {
      id: "team",
      title: { vi: "Quản lý", en: "Management" },
      jobs: [
        { name: { vi: "Điều hành đội ngũ IT", en: "IT team lead" }, text: { vi: "Lập kế hoạch dự án, báo cáo tiến độ; nghiên cứu công nghệ mới.", en: "Plan projects and report progress; research new technology." } }
      ]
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
