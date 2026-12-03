import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSidebar } from "../context/SidebarContext";
import { usePermission } from "../context/PermissionContext";
import {
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  ListIcon,
  FileIcon,
  UserIcon,
  DollarLineIcon,
  TaskIcon,
  // UserCircleIcon,
  GroupIcon,
  CheckLineIcon,
  BoxIconLine,
  LockIcon,
  PieChartIcon,
  PaperPlaneIcon,
} from "../icons";
import { LuWarehouse } from "react-icons/lu";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
};

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { permissions, loading } = usePermission();
  const location = useLocation();

  const [navItems, setNavItems] = useState<NavItem[]>([]);
  const [othersItems, setOthersItems] = useState<NavItem[]>([]);
  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "others";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // ✅ Helper — Checks if any permission in a section is true
  const hasTruePermission = (group: any) =>
    group && Object.values(group).some((v) => v === true);

  // ✅ Build sidebar items dynamically from permissions 
  useEffect(() => {
    if (loading) {
      console.log("⏳ Still loading permissions...");
      return;
    }

    if (!permissions || Object.keys(permissions).length === 0) {
      console.log("🚫 No permissions found — sidebar empty");
      setNavItems([]);
      return;
    }

    console.log("🧠 Sidebar rebuilding with permissions:", permissions);

    const generatedNavItems: NavItem[] = [
      {
        icon: <GridIcon />,
        name: "Dashboard",
        subItems: [{ name: "Dashboard", path: "/", pro: false }],
      },
    ];

    // 👥 Staff
    const staffSubItems = [];

    // Add Staff List if permission exists
    if (permissions.staff?.Listing) {
      staffSubItems.push({ name: "Staff List", path: "/staff/list" });
    }

    // Add Role List under Staff if permission exists
    if (permissions.rolepermission?.Listing) {
      staffSubItems.push({ name: "Role List", path: "/role/list" });
    }


    // Only push Staff menu if there are sub-items
    if (staffSubItems.length > 0) {
      generatedNavItems.push({
        name: "Staff",
        icon: <GroupIcon />,
        subItems: staffSubItems,
      });
    }

    // 📅 Attendance
    // if (permissions.attendance?.Listing) {
    //   generatedNavItems.push({
    //     name: "Attendance",
    //     icon: <CheckLineIcon />,
    //     subItems: [{ name: "Attendance List", path: "/attendance" }],
    //   });
    // }

    // 🏢 Reseller + LCO
    // const resellerSubItems = [];

// if (permissions.reseller?.Listing)
//   resellerSubItems.push({ name: "Reseller List", path: "/retailer/list" });

// if (permissions.lco?.Listing)
//   resellerSubItems.push({ name: "LCO List", path: "/lco/list" });

// if (permissions.pricebook?.Listing)
//   resellerSubItems.push({
//     name: "Price Book List",
//     path: "/pricebook/list",
//   });

// generatedNavItems.push({
//   name: "Price Book",
//   icon: <UserCircleIcon />,
//   subItems: resellerSubItems,
// });
    // const resellerSubItems = [];
    // if (permissions.reseller?.Listing)
    //   resellerSubItems.push({ name: "Reseller List", path: "/retailer/list" });
    // if (permissions.lco?.Listing)
    //   resellerSubItems.push({ name: "LCO List", path: "/lco/list" });
    // if (resellerSubItems.length > 0)
    //   if (permissions.pricebook?.Listing)
    //     resellerSubItems.push({
    //       name: "Price Book List",
    //       path: "/pricebook/list",
    //     });
    // generatedNavItems.push({
    //   name: "Reseller/Lco",
    //   icon: <UserCircleIcon />,
    //   subItems: resellerSubItems,
    // });

    //    if (permissions.pricebook?.listing)
    // priceBookSubItems.push({
    //   name: "Price Book List",
    //   path: "/pricebook/list",
    // });

    // 📦 Package
    const packageSubItems = [];

    // Existing Package List
    if (permissions.package?.Listing) {
      packageSubItems.push({
        name: "Package List",
        path: "/package/list"
      });
    }

    // NEW — OTT Package List
    if (permissions.package?.OttListing) {
      packageSubItems.push({
        name: "OTT Package",
        path: "/package/ott-list"
      });
    }

    // NEW — IPTV Package List
    if (permissions.package?.IptvListing) {
      packageSubItems.push({
        name: "IPTV Package ",
        path: "/package/iptv-list"
      });
    }

    // Push to menu only if items exist
    if (packageSubItems.length > 0) {
      generatedNavItems.push({
        name: "Package",
        icon: <BoxIconLine />,
        subItems: packageSubItems,
      });
    }
    // const packageSubItems = [];
    // if (permissions.package?.listing)
    //   packageSubItems.push({ name: "Package List", path: "/package/list" });
    // if (packageSubItems.length > 0)
    //   generatedNavItems.push({
    //     name: "Package",
    //     icon: <ListIcon />,
    //     subItems: packageSubItems,
    //   });

    // 👤 Customer
    const customerSubItems = [];
    if (permissions.customer?.Listing)
      customerSubItems.push({ name: "Customer List", path: "/user/list" });
    if (customerSubItems.length > 0)
      generatedNavItems.push({
        name: "Customer",
        icon: <UserIcon />,
        subItems: customerSubItems,
      });

    // 🔐 Role Permission
    // const rolePermissionSubItems = [];
    // if (permissions.rolepermission?.listing)
    //   rolePermissionSubItems.push({ name: "Role List", path: "/role/list" });
    // if (rolePermissionSubItems.length > 0)
    //   generatedNavItems.push({
    //     name: "Role Permission",
    //     icon: <ListIcon />,
    //     subItems: rolePermissionSubItems,
    //   });

    // 📊 Reports
    const reportsSubItems = [];
    if (hasTruePermission(permissions.Report))
      reportsSubItems.push({ name: "Report List", path: "/report/list" });
    if (reportsSubItems.length > 0)
      generatedNavItems.push({
        name: "Reports",
        icon: <ListIcon />,
        subItems: reportsSubItems,
      });

    // 🎫 Tickets (fixed naming and all keys)

    const ticketsSubItems = [];
    if (permissions.tickets?.Create)
      ticketsSubItems.push({ name: "Create Ticket", path: "/ticket/create" });
    if (permissions.tickets?.ManageOpenList)
      ticketsSubItems.push({ name: "Manage Ticket", path: "/ticket/manage" });
    if (permissions.tickets?.CloseTicketList)
      ticketsSubItems.push({ name: "Close Ticket", path: "/ticket/close" });
    if (permissions.tickets?.AllTicketList)
      ticketsSubItems.push({ name: "All Ticket", path: "/ticket/all" });
    if (permissions.tickets?.ApprovalTicketList)
      ticketsSubItems.push({
        name: "Approval Ticket",
        path: "/ticket/approval",
      });
    if (permissions.tickets?.RenewalTicketList)
      ticketsSubItems.push({ name: "Renewal Ticket", path: "/ticket/renewal" });
    if (ticketsSubItems.length > 0)
      generatedNavItems.push({
        name: "Tickets",
        icon: <TaskIcon />,
        subItems: ticketsSubItems,
      });

    // 🏷️ Sales (Lead)
    const salesSubItems = [];
    if (permissions.lead?.Create)
      salesSubItems.push({ name: "Create Lead", path: "/sales/lead/create" });
    if (permissions.lead?.Listing)
      salesSubItems.push({ name: "Manage Lead", path: "/sales/lead/manage" });
    if (permissions.lead?.ConvertedList)
      salesSubItems.push({ name: "Converted Lead", path: "/sales/lead/converted" });
    if (salesSubItems.length > 0)
      generatedNavItems.push({
        name: "Sales/Leads",
        icon: <PieChartIcon />,
        subItems: salesSubItems,
      });

    // 💰 Invoice
    const invoiceSubItems = [];
    if (hasTruePermission(permissions.invoice)) {
      if (permissions.invoice?.PackageRechargeList)
        invoiceSubItems.push({
          name: "Package Recharge",
          path: "/invoice/package-recharge",
        });
      if (permissions.invoice?.OttRecharge)
        invoiceSubItems.push({
          name: "OTT Recharge",
          path: "/invoice/ott-recharge",
        });
      if (permissions.invoice?.IptvRecharge)
        invoiceSubItems.push({
          name: "IPTV Recharge",
          path: "/invoice/iptv-recharge",
        });
      if (permissions.invoice?.TaxInvoiceList)
        invoiceSubItems.push({
          name: "Tax Invoice",
          path: "/invoice/tax-invoice",
        });
    }
    if (invoiceSubItems.length > 0)
      generatedNavItems.push({
        name: "Invoice",
        icon: <CheckLineIcon />,
        subItems: invoiceSubItems,
      });

    // 💳 Payment
    const paymentSubItems = [];
    if (hasTruePermission(permissions.payment)) {
      if (permissions.payment?.Add)
        paymentSubItems.push({
          name: "Add Payment",
          path: "/add/payment",
        });
      if (permissions.payment?.Success)
        paymentSubItems.push({
          name: "Received Payment",
          path: "/received/payment",
        });
      if (permissions.payment?.Failed)
        paymentSubItems.push({
          name: "Pending Payment",
          path: "/pending/payment",
        });
      if (permissions.payment?.Failed) {
        paymentSubItems.push({
          name: "Failed Payment",
          path: "/failed/payment",
        });
        paymentSubItems.push({
          name: "Unconfirmed Payment",
          path: "/unconfirmed/payment",
        });
      }
      paymentSubItems.push({
        name: "Payment Collection",
        path: "/payment/collection",
      });
    }
    if (paymentSubItems.length > 0)
      generatedNavItems.push({
        name: "Payment",
        icon: <DollarLineIcon />,
        subItems: paymentSubItems,
      });

    // // 🧾 Price Book
    // const priceBookSubItems = [];
    // if (permissions.pricebook?.listing)
    //   priceBookSubItems.push({
    //     name: "Price Book List",
    //     path: "/pricebook/list",
    //   });
    // if (priceBookSubItems.length > 0)
    //   generatedNavItems.push({
    //     name: "Price Book",
    //     icon: <FileIcon />,
    //     subItems: priceBookSubItems,
    //   });

    // ⚙️ Config
    // const configSubItems = [];
    // if (permissions.configlist?.Listing)
    //   configSubItems.push({ name: "Config List", path: "/config/list" });
    // if (configSubItems.length > 0)
    //   generatedNavItems.push({
    //     name: "Config List",
    //     icon: <FileIcon />,
    //     subItems: configSubItems,
    //   });


// 📦 Stock Management (Including Stock Category)
const stockManagementSubItems = [];

// Hardware List
if (hasTruePermission(permissions.setting)) {
  if (permissions.setting?.HardwareList) {
    stockManagementSubItems.push({
      name: "Hardware List",
      path: "/setting/hardware/list",
    });
    stockManagementSubItems.push({
      name: "Hardware Type",
      path: "/setting/hardware-type/list",
    });
  }
}

// Stock Category - Categories
if (hasTruePermission(permissions.stockCategory)) {
  stockManagementSubItems.push({
    name: "Categories",
    path: "/stock-category/categories",
  });
}

// Total Available Stock
if (permissions.stockCategory?.TotalAvailable) {
  stockManagementSubItems.push({
    name: "Total Available Stock",
    path: "/stock-category/total-available",
  });
}

// Total Assigned Stock
if (permissions.stockCategory?.TotalAssigned) {
  stockManagementSubItems.push({
    name: "Total Assigned Stock",
    path: "/stock-category/total-assigned",
  });
}

// Assign to Engineer
if (permissions.stockCategory?.AssignToEngineer) {
  stockManagementSubItems.push({
    name: "Assign to Engineer",
    path: "/stock-category/assign-to-engineer",
  });
}

// Assign to User
if (permissions.stockCategory?.AssignToUser) {
  stockManagementSubItems.push({
    name: "Assign to User",
    path: "/stock-category/assign-to-user",
  });
}

// Generate Single Stock Management Menu
if (stockManagementSubItems.length > 0) {
  generatedNavItems.push({
    name: "Stock Management",
    icon: <LuWarehouse />,
    subItems: stockManagementSubItems,
  });
}


    // // 📦 Stock Management
    // const stockManagementSubItems = [];

    // if (hasTruePermission(permissions.setting)) {
    //   if (permissions.setting?.HardwareList) {
    //     stockManagementSubItems.push({
    //       name: "Hardware List",
    //       path: "/setting/hardware/list",
    //     });
    //   }
    // }

    // if (stockManagementSubItems.length > 0) {
    //   generatedNavItems.push({
    //     name: "Stock Management",
    //     icon: <FileIcon />, // any icon
    //     subItems: stockManagementSubItems,
    //   });
    // }

    // // 📦 Stock Category
    // const stockCategorySubItems = [];

    // if (hasTruePermission(permissions.stockCategory)) {
    //   stockCategorySubItems.push({
    //     name: "Categories",
    //     path: "/stock-category/categories",
    //   });
    // }

    // if (permissions.stockCategory?.TotalAvailable)
    //   stockCategorySubItems.push({
    //     name: "Total Available Stock",
    //     path: "/stock-category/total-available",
    //   });
    // if (permissions.stockCategory?.TotalAssigned)
    //   stockCategorySubItems.push({
    //     name: "Total Assigned Stock",
    //     path: "/stock-category/total-assigned",
    //   });
    // if (permissions.stockCategory?.AssignToEngineer)
    //   stockCategorySubItems.push({
    //     name: "Assign to Engineer",
    //     path: "/stock-category/assign-to-engineer",
    //   });
    // if (permissions.stockCategory?.AssignToUser)
    //   stockCategorySubItems.push({
    //     name: "Assign to User",
    //     path: "/stock-category/assign-to-user",
    //   });

    // if (stockCategorySubItems.length > 0) {
    //   generatedNavItems.push({
    //     name: "Stock Category",
    //     icon: <BoxIconLine />,
    //     subItems: stockCategorySubItems,
    //   });
    // }

    // 🏷️ Expenses
    // const categorySubItems = [];

    // if (permissions.expenseCategory?.Listing)
    //   categorySubItems.push({
    //     name: "Expenses Category",
    //     path: "/category/expenses",
    //   });
    // if (permissions.expense?.Listing)
    //   categorySubItems.push({
    //     name: "Expense List",
    //     path: "/category/expense-list",
    //   });

    // if (categorySubItems.length > 0) {
    //   generatedNavItems.push({
    //     name: "Expenses",
    //     icon: <ListIcon />,
    //     subItems: categorySubItems,
    //   });
    // }

    // 🧩 Settings
    const settingSubItems = [];
    if (hasTruePermission(permissions.setting)) {
      settingSubItems.push({
        name: "Activity Logs",
        path: "/setting/monitoring-logs",
      });
      settingSubItems.push({
        name: "SMS Templates",
        path: "/setting/sms-template/list",
      });
      settingSubItems.push({
        name: "API Configuration",
        path: "/setting/api-configuration",
      });
      settingSubItems.push({
        name: "Payment Mode",
        path: "/setting/payment-mode",
      });
      settingSubItems.push({
        name: "Lead Stage",
        path: "/setting/lead-stage",
      });
      if (permissions.setting?.TicketReplyList)
        settingSubItems.push({
          name: "Ticket Reply",
          path: "/setting/ticketReplyOption/List",
        });
      if (permissions.setting?.TicketResolutionList)
        settingSubItems.push({
          name: "Ticket Resolution",
          path: "/setting/resolution/List",
        });
      if (permissions.setting?.TicketCategoryList)
        settingSubItems.push({
          name: "Ticket Category",
          path: "/setting/ticketcattogry",
        });
      if (permissions.setting?.ZoneList)
        settingSubItems.push({
          name: "Area List",
          path: "/setting/zonelist",
        });
      if (permissions.setting?.SubZoneList)
        settingSubItems.push({
          name: "Zone List",
          path: "/setting/subZone/list",
        });
      if (permissions.setting?.ServerList)
        settingSubItems.push({
          name: "Server List",
          path: "/setting/serverList",
        });

      if (permissions.setting?.BannerList)
        settingSubItems.push({
          name: "Banner",
          path: "/setting/banner/list",
        });

      // if (permissions.setting?.PoolList)
      //   settingSubItems.push({
      //     name: "Pool",
      //     path: "/setting/poolList"
      //   });

      // if (permissions.setting?.hardwareList)
      //   settingSubItems.push({
      //     name: "Hardware List",
      //     path: "/setting/hardware/list",
      //   });

    }
    if (settingSubItems.length > 0)
      generatedNavItems.push({
        name: "Setting",
        icon: <LockIcon />,
        subItems: settingSubItems,
      });

    setNavItems(generatedNavItems);

    // Others (Static)
    setOthersItems([
      ...(permissions.userCms?.Listing
        ? [
          {
            icon: <PieChartIcon />,
            name: "CMS",
            subItems: [{ name: "User CMS", path: "/user-cms" }],
          },
        ]
        : []),
      ...(permissions
        ?
        [
          {
            icon: <PaperPlaneIcon />,
            name: "Connection Request",
            subItems: [
              { name: "Connection Request", path: "/connection-request" },
            ],
          },
        ]
        : []
      ),
    ]);

    // ]);
  }, [permissions, loading]);

  // ✅ Active link logic
  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  // ✅ Handle open submenus based on current path
  useEffect(() => {
    let submenuMatched = false;
    ["main", "others"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : othersItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({ type: menuType as "main" | "others", index });
              submenuMatched = true;
            }
          });
        }
      });
    });
    if (!submenuMatched) setOpenSubmenu(null);
  }, [location, isActive, navItems, othersItems]);

  // ✅ Adjust submenu height animation
  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prev) => ({
          ...prev,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  // ✅ Toggle submenus
  const handleSubmenuToggle = (index: number, menuType: "main" | "others") => {
    setOpenSubmenu((prev) =>
      prev && prev.type === menuType && prev.index === index
        ? null
        : { type: menuType, index }
    );
  };

  // ✅ Render menu list
  const renderMenuItems = (items: NavItem[], menuType: "main" | "others") => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group ${openSubmenu?.type === menuType && openSubmenu?.index === index
                ? "menu-item-active"
                : "menu-item-inactive"
                } cursor-pointer ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "lg:justify-start"
                }`}
            >
              <span
                className={`menu-item-icon-size ${openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-icon-active"
                  : "menu-item-icon-inactive"
                  }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200 ${openSubmenu?.type === menuType &&
                    openSubmenu?.index === index
                    ? "rotate-180 text-brand-500"
                    : ""
                    }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                  }`}
              >
                <span
                  className={`menu-item-icon-size ${isActive(nav.path)
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                    }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
              </Link>
            )
          )}

          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              // ref={(el) => (subMenuRefs.current[`${menuType}-${index}`] = el)}
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`menu-dropdown-item ${isActive(subItem.path)
                        ? "menu-dropdown-item-active"
                        : "menu-dropdown-item-inactive"
                        }`}
                    >
                      {subItem.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  if (loading)
    return (
      <div className="flex justify-center items-center h-screen text-gray-400">
        Loading sidebar...
      </div>
    );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Logo */}
      <div
        className={`py-2 mx-10 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
      >
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="relative h-10 w-[150px] overflow-hidden">
              <img
                className="absolute left-0 top-[-54px] w-[150px] max-w-none dark:hidden"
                src="/images/logo/netway-logo.png"
                alt="Logo"
                width={150}
                height={40}
              />
              <img
                className="absolute inset-0 hidden h-full w-full object-contain dark:block"
                src="/images/logo/logo-dark.svg"
                alt="Logo"
                width={150}
                height={40}
              />
            </div>
          ) : (
            <img
              src="/images/logo/logo-icon.svg"
              alt="Logo"
              width={32}
              height={32}
            />
          )}
        </Link>
      </div>

      {/* Menus */}
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            {/* Main */}
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Menu"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>

            {/* Others */}
            <div>
              <h2
                className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Others"
                ) : (
                  <HorizontaLDots />
                )}
              </h2>
              {renderMenuItems(othersItems, "others")}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
