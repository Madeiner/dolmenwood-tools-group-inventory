import {formattedNotes} from '../description.mjs';
import {descriptionLinks} from '../links.mjs';
import {LOG_LIMIT} from '../history.mjs';
import {resourceLabel,resourceUnits,resourceRule,types,canConsumeType,kinds} from '../changes.mjs';
import {t as tr, language, phrase} from '../locale.mjs';
import {planInventory, settlement} from '../planner.mjs';
export const markup = "\n<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"0\" height=\"0\" style=\"position:absolute\"><defs><symbol id=\"i-history\" viewBox=\"0 0 24 24\">\n  <path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" />\n  <path d=\"M3 3v5h5\" />\n  <path d=\"M12 7v5l4 2\" />\n</symbol>\n<symbol id=\"i-settings\" viewBox=\"0 0 24 24\">\n  <path d=\"M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z\" />\n  <circle cx=\"12\" cy=\"12\" r=\"3\" />\n</symbol>\n<symbol id=\"i-backpack\" viewBox=\"0 0 24 24\">\n  <path d=\"M4 10a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z\" />\n  <path d=\"M8 10h8\" />\n  <path d=\"M8 18h8\" />\n  <path d=\"M8 22v-6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v6\" />\n  <path d=\"M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2\" />\n</symbol>\n<symbol id=\"i-user-round\" viewBox=\"0 0 24 24\">\n  <circle cx=\"12\" cy=\"8\" r=\"5\" />\n  <path d=\"M20 21a8 8 0 0 0-16 0\" />\n</symbol>\n<symbol id=\"i-weight\" viewBox=\"0 0 24 24\">\n  <circle cx=\"12\" cy=\"5\" r=\"3\" />\n  <path d=\"M6.5 8a2 2 0 0 0-1.905 1.46L2.1 18.5A2 2 0 0 0 4 21h16a2 2 0 0 0 1.925-2.54L19.4 9.5A2 2 0 0 0 17.48 8Z\" />\n</symbol>\n<symbol id=\"i-coins\" viewBox=\"0 0 24 24\">\n  <circle cx=\"8\" cy=\"8\" r=\"6\" />\n  <path d=\"M18.09 10.37A6 6 0 1 1 10.34 18\" />\n  <path d=\"M7 6h1v4\" />\n  <path d=\"m16.71 13.88.7.71-2.82 2.82\" />\n</symbol>\n<symbol id=\"i-plus\" viewBox=\"0 0 24 24\">\n  <path d=\"M5 12h14\" />\n  <path d=\"M12 5v14\" />\n</symbol>\n<symbol id=\"i-minus\" viewBox=\"0 0 24 24\">\n  <path d=\"M5 12h14\" />\n</symbol>\n<symbol id=\"i-arrow-down\" viewBox=\"0 0 24 24\">\n  <path d=\"M12 5v14\" />\n  <path d=\"m19 12-7 7-7-7\" />\n</symbol>\n<symbol id=\"i-arrow-up\" viewBox=\"0 0 24 24\">\n  <path d=\"m5 12 7-7 7 7\" />\n  <path d=\"M12 19V5\" />\n</symbol>\n<symbol id=\"i-arrow-right-left\" viewBox=\"0 0 24 24\">\n  <path d=\"m16 3 4 4-4 4\" />\n  <path d=\"M20 7H4\" />\n  <path d=\"m8 21-4-4 4-4\" />\n  <path d=\"M4 17h16\" />\n</symbol>\n<symbol id=\"i-arrow-right\" viewBox=\"0 0 24 24\">\n  <path d=\"M5 12h14\" />\n  <path d=\"m12 5 7 7-7 7\" />\n</symbol>\n<symbol id=\"i-chevron-right\" viewBox=\"0 0 24 24\">\n  <path d=\"m9 18 6-6-6-6\" />\n</symbol>\n<symbol id=\"i-chevron-down\" viewBox=\"0 0 24 24\">\n  <path d=\"m6 9 6 6 6-6\" />\n</symbol>\n<symbol id=\"i-box\" viewBox=\"0 0 24 24\">\n  <path d=\"M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z\" />\n  <path d=\"m3.3 7 8.7 5 8.7-5\" />\n  <path d=\"M12 22V12\" />\n</symbol>\n<symbol id=\"i-package-open\" viewBox=\"0 0 24 24\">\n  <path d=\"M12 22v-9\" />\n  <path d=\"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z\" />\n  <path d=\"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13\" />\n  <path d=\"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z\" />\n</symbol>\n<symbol id=\"i-x\" viewBox=\"0 0 24 24\">\n  <path d=\"M18 6 6 18\" />\n  <path d=\"m6 6 12 12\" />\n</symbol>\n<symbol id=\"i-check\" viewBox=\"0 0 24 24\">\n  <path d=\"M20 6 9 17l-5-5\" />\n</symbol>\n<symbol id=\"i-lock-keyhole\" viewBox=\"0 0 24 24\">\n  <circle cx=\"12\" cy=\"16\" r=\"1\" />\n  <rect x=\"3\" y=\"10\" width=\"18\" height=\"12\" rx=\"2\" />\n  <path d=\"M7 10V7a5 5 0 0 1 10 0v3\" />\n</symbol>\n<symbol id=\"i-lock-keyhole-open\" viewBox=\"0 0 24 24\">\n  <circle cx=\"12\" cy=\"16\" r=\"1\" />\n  <rect width=\"18\" height=\"12\" x=\"3\" y=\"10\" rx=\"2\" />\n  <path d=\"M7 10V7a5 5 0 0 1 9.33-2.5\" />\n</symbol>\n<symbol id=\"i-pencil\" viewBox=\"0 0 24 24\">\n  <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />\n  <path d=\"m15 5 4 4\" />\n</symbol>\n<symbol id=\"i-trash-2\" viewBox=\"0 0 24 24\">\n  <path d=\"M3 6h18\" />\n  <path d=\"M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6\" />\n  <path d=\"M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2\" />\n  <line x1=\"10\" x2=\"10\" y1=\"11\" y2=\"17\" />\n  <line x1=\"14\" x2=\"14\" y1=\"11\" y2=\"17\" />\n</symbol>\n<symbol id=\"i-rotate-ccw\" viewBox=\"0 0 24 24\">\n  <path d=\"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8\" />\n  <path d=\"M3 3v5h5\" />\n</symbol>\n<symbol id=\"i-hand-coins\" viewBox=\"0 0 24 24\">\n  <path d=\"M11 15h2a2 2 0 1 0 0-4h-3c-.6 0-1.1.2-1.4.6L3 17\" />\n  <path d=\"m7 21 1.6-1.4c.3-.4.8-.6 1.4-.6h4c1.1 0 2.1-.4 2.8-1.2l4.6-4.4a2 2 0 0 0-2.75-2.91l-4.2 3.9\" />\n  <path d=\"m2 16 6 6\" />\n  <circle cx=\"16\" cy=\"9\" r=\"2.9\" />\n  <circle cx=\"6\" cy=\"5\" r=\"3\" />\n</symbol>\n<symbol id=\"i-sliders-horizontal\" viewBox=\"0 0 24 24\">\n  <line x1=\"21\" x2=\"14\" y1=\"4\" y2=\"4\" />\n  <line x1=\"10\" x2=\"3\" y1=\"4\" y2=\"4\" />\n  <line x1=\"21\" x2=\"12\" y1=\"12\" y2=\"12\" />\n  <line x1=\"8\" x2=\"3\" y1=\"12\" y2=\"12\" />\n  <line x1=\"21\" x2=\"16\" y1=\"20\" y2=\"20\" />\n  <line x1=\"12\" x2=\"3\" y1=\"20\" y2=\"20\" />\n  <line x1=\"14\" x2=\"14\" y1=\"2\" y2=\"6\" />\n  <line x1=\"8\" x2=\"8\" y1=\"10\" y2=\"14\" />\n  <line x1=\"16\" x2=\"16\" y1=\"18\" y2=\"22\" />\n</symbol>\n<symbol id=\"i-scroll-text\" viewBox=\"0 0 24 24\">\n  <path d=\"M15 12h-5\" />\n  <path d=\"M15 8h-5\" />\n  <path d=\"M19 17V5a2 2 0 0 0-2-2H4\" />\n  <path d=\"M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3\" />\n</symbol>\n<symbol id=\"i-book-open\" viewBox=\"0 0 24 24\">\n  <path d=\"M12 7v14\" />\n  <path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\" />\n</symbol>\n<symbol id=\"i-sword\" viewBox=\"0 0 24 24\">\n  <polyline points=\"14.5 17.5 3 6 3 3 6 3 17.5 14.5\" />\n  <line x1=\"13\" x2=\"19\" y1=\"19\" y2=\"13\" />\n  <line x1=\"16\" x2=\"20\" y1=\"16\" y2=\"20\" />\n  <line x1=\"19\" x2=\"21\" y1=\"21\" y2=\"19\" />\n</symbol>\n<symbol id=\"i-shirt\" viewBox=\"0 0 24 24\">\n  <path d=\"M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z\" />\n</symbol>\n<symbol id=\"i-gem\" viewBox=\"0 0 24 24\">\n  <path d=\"M6 3h12l4 6-10 13L2 9Z\" />\n  <path d=\"M11 3 8 9l4 13 4-13-3-6\" />\n  <path d=\"M2 9h20\" />\n</symbol>\n<symbol id=\"i-shield\" viewBox=\"0 0 24 24\">\n  <path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />\n</symbol>\n<symbol id=\"i-menu\" viewBox=\"0 0 24 24\">\n  <line x1=\"4\" x2=\"20\" y1=\"12\" y2=\"12\" />\n  <line x1=\"4\" x2=\"20\" y1=\"6\" y2=\"6\" />\n  <line x1=\"4\" x2=\"20\" y1=\"18\" y2=\"18\" />\n</symbol>\n<symbol id=\"i-scale\" viewBox=\"0 0 24 24\">\n  <path d=\"m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\" />\n  <path d=\"m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z\" />\n  <path d=\"M7 21h10\" />\n  <path d=\"M12 3v18\" />\n  <path d=\"M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2\" />\n</symbol>\n<symbol id=\"i-undo-2\" viewBox=\"0 0 24 24\">\n  <path d=\"M9 14 4 9l5-5\" />\n  <path d=\"M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11\" />\n</symbol>\n<symbol id=\"i-flask-round\" viewBox=\"0 0 24 24\">\n  <path d=\"M10 2v6.292a7 7 0 1 0 4 0V2\" />\n  <path d=\"M5 15h14\" />\n  <path d=\"M8.5 2h7\" />\n</symbol>\n<symbol id=\"i-grip-vertical\" viewBox=\"0 0 24 24\">\n  <circle cx=\"9\" cy=\"12\" r=\"1\" />\n  <circle cx=\"9\" cy=\"5\" r=\"1\" />\n  <circle cx=\"9\" cy=\"19\" r=\"1\" />\n  <circle cx=\"15\" cy=\"12\" r=\"1\" />\n  <circle cx=\"15\" cy=\"5\" r=\"1\" />\n  <circle cx=\"15\" cy=\"19\" r=\"1\" />\n</symbol>\n<symbol id=\"i-wheat\" viewBox=\"0 0 24 24\">\n  <path d=\"M2 22 16 8\" />\n  <path d=\"M3.47 12.53 5 11l1.53 1.53a3.5 3.5 0 0 1 0 4.94L5 19l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" />\n  <path d=\"M7.47 8.53 9 7l1.53 1.53a3.5 3.5 0 0 1 0 4.94L9 15l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" />\n  <path d=\"M11.47 4.53 13 3l1.53 1.53a3.5 3.5 0 0 1 0 4.94L13 11l-1.53-1.53a3.5 3.5 0 0 1 0-4.94Z\" />\n  <path d=\"M20 2h2v2a4 4 0 0 1-4 4h-2V6a4 4 0 0 1 4-4Z\" />\n  <path d=\"M11.47 17.47 13 19l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L5 19l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />\n  <path d=\"M15.47 13.47 17 15l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L9 15l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />\n  <path d=\"M19.47 9.47 21 11l-1.53 1.53a3.5 3.5 0 0 1-4.94 0L13 11l1.53-1.53a3.5 3.5 0 0 1 4.94 0Z\" />\n</symbol>\n<symbol id=\"i-droplet\" viewBox=\"0 0 24 24\">\n  <path d=\"M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z\" />\n</symbol>\n<symbol id=\"i-target\" viewBox=\"0 0 24 24\">\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <circle cx=\"12\" cy=\"12\" r=\"6\" />\n  <circle cx=\"12\" cy=\"12\" r=\"2\" />\n</symbol>\n<symbol id=\"i-circle-help\" viewBox=\"0 0 24 24\">\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3\" />\n  <path d=\"M12 17h.01\" />\n</symbol>\n<symbol id=\"i-users-round\" viewBox=\"0 0 24 24\">\n  <path d=\"M18 21a8 8 0 0 0-16 0\" />\n  <circle cx=\"10\" cy=\"8\" r=\"5\" />\n  <path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\" />\n</symbol>\n<symbol id=\"i-chevron-up\" viewBox=\"0 0 24 24\">\n  <path d=\"m18 15-6-6-6 6\" />\n</symbol>\n<symbol id=\"i-castle\" viewBox=\"0 0 24 24\">\n  <path d=\"M22 20v-9H2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2Z\" />\n  <path d=\"M18 11V4H6v7\" />\n  <path d=\"M15 22v-4a3 3 0 0 0-3-3a3 3 0 0 0-3 3v4\" />\n  <path d=\"M22 11V9\" />\n  <path d=\"M2 11V9\" />\n  <path d=\"M6 4V2\" />\n  <path d=\"M18 4V2\" />\n  <path d=\"M10 4V2\" />\n  <path d=\"M14 4V2\" />\n</symbol>\n<symbol id=\"i-boxes\" viewBox=\"0 0 24 24\">\n  <path d=\"M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z\" />\n  <path d=\"m7 16.5-4.74-2.85\" />\n  <path d=\"m7 16.5 5-3\" />\n  <path d=\"M7 16.5v5.17\" />\n  <path d=\"M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z\" />\n  <path d=\"m17 16.5-5-3\" />\n  <path d=\"m17 16.5 4.74-2.85\" />\n  <path d=\"M17 16.5v5.17\" />\n  <path d=\"M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z\" />\n  <path d=\"M12 8 7.26 5.15\" />\n  <path d=\"m12 8 4.74-2.85\" />\n  <path d=\"M12 13.5V8\" />\n</symbol>\n<symbol id=\"i-flame\" viewBox=\"0 0 24 24\">\n  <path d=\"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z\" />\n</symbol>\n<symbol id=\"i-sun\" viewBox=\"0 0 24 24\">\n  <circle cx=\"12\" cy=\"12\" r=\"4\" />\n  <path d=\"M12 2v2\" />\n  <path d=\"M12 20v2\" />\n  <path d=\"m4.93 4.93 1.41 1.41\" />\n  <path d=\"m17.66 17.66 1.41 1.41\" />\n  <path d=\"M2 12h2\" />\n  <path d=\"M20 12h2\" />\n  <path d=\"m6.34 17.66-1.41 1.41\" />\n  <path d=\"m19.07 4.93-1.41 1.41\" />\n</symbol>\n<symbol id=\"i-sparkles\" viewBox=\"0 0 24 24\">\n  <path d=\"M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z\" />\n  <path d=\"M20 3v4\" />\n  <path d=\"M22 5h-4\" />\n  <path d=\"M4 17v2\" />\n  <path d=\"M5 18H3\" />\n</symbol>\n<symbol id=\"i-pickaxe\" viewBox=\"0 0 24 24\">\n  <path d=\"M14.531 12.469 6.619 20.38a1 1 0 1 1-3-3l7.912-7.912\" />\n  <path d=\"M15.686 4.314A12.5 12.5 0 0 0 5.461 2.958 1 1 0 0 0 5.58 4.71a22 22 0 0 1 6.318 3.393\" />\n  <path d=\"M17.7 3.7a1 1 0 0 0-1.4 0l-4.6 4.6a1 1 0 0 0 0 1.4l2.6 2.6a1 1 0 0 0 1.4 0l4.6-4.6a1 1 0 0 0 0-1.4z\" />\n  <path d=\"M19.686 8.314a12.501 12.501 0 0 1 1.356 10.225 1 1 0 0 1-1.751-.119 22 22 0 0 0-3.393-6.319\" />\n</symbol>\n</defs></svg>\n<div class=\"page\">\n<header>\n<div class=\"brand\">\n<svg viewBox=\"0 0 76 63\" fill=\"currentColor\" aria-hidden=\"true\">\n<defs><path id=\"pine\" d=\"M10 0Q8 10 3 16L7 15Q6 19 1 24L6 23Q5 27 0 32L9 30L9 39H11L11 30L20 32Q15 27 14 23L19 24L13 15L17 16Q12 10 10 0\"/></defs>\n<use href=\"#pine\" transform=\"translate(2 21) scale(.8)\"/><use href=\"#pine\" transform=\"translate(51 4) scale(1.13)\"/><use href=\"#pine\" transform=\"translate(60 26) scale(.78)\"/><use href=\"#pine\" transform=\"translate(11 5) scale(.86)\"/>\n<path stroke=\"var(--paper)\" stroke-width=\"2\" d=\"M16 54l4-27 12 1-3 28zm28 1-3-29 12-1 5 31zM13 24l9-8 27-2 12 6-4 9-45 3z\"/>\n<path d=\"M1 56Q24 47 35 54Q48 48 75 55L56 56L64 58H11L20 56ZM35 2l1.5 4 4 1-4 1.5L35 13l-1.5-4.5-4-1.5 4-1Z\"/>\n<path d=\"M17 25l9-5 18-3-16 5ZM22 33l4-1-6 15ZM44 32l4-1-2 14ZM51 18l6 3-4 3Z\" fill=\"var(--paper)\"/>\n</svg><span>Dolmenwood Tools</span></div>\n<div class=\"subtitle\">Party Inventory</div>\n<div class=\"tools\" id=\"tools\"></div>\n</header>\n<div id=\"sticky\"><nav id=\"tabs\" aria-label=\"Party members\"></nav><div id=\"resources\" aria-label=\"Group resources\"></div></div>\n<main id=\"sheet\"></main>\n<footer><span>Party Inventory</span><span>✦</span><button id=\"mode\" data-action=\"settings\"></button></footer>\n</div>\n<dialog closedby=\"closerequest\" id=\"modal\" aria-labelledby=\"modalName\"></dialog>\n<div id=\"toast\" role=\"status\" hidden></div>\n";

const isBag=it=>!!it?.bagId;
const treasureItem=it=>!it.unknown&&(it.t===3||it.treasure===true);
const normalize=s=>s.trim().toLowerCase();
// Sum in copper to keep fractional gold exact for mixed denominations.
const stackCopper=it=>BigInt(it.cost)*BigInt(it.q)*({cp:1n,sp:10n,gp:100n,pp:1000n}[it.costDenomination]??100n);

const moneyUnit=u=>tr(u);
const weightText=n=>Number(n).toLocaleString(language(),{maximumFractionDigits:5,useGrouping:false});
function loadUnits(n,slots){
 if(language()==='it')return weightText(n)+' '+(slots?'slot':n===1?'moneta':'monete');
 return weightText(n)+' '+(slots?'slot':'coin')+(n===1?'':'s');
}
function goldNumber(cp){
 const fraction=String(cp%100n).padStart(2,'0').replace(/0+$/,'');
 return (cp/100n).toLocaleString(language())+(fraction?(language()==='it'?',':'.')+fraction:'');
}
const gold=cp=>goldNumber(cp)+' '+moneyUnit('gp');
function resourceAmounts(actors,r,include){
 return actors.map((a,i)=>!include(i)?0:a.items.reduce((v,it)=>v+resourceUnits(it,types[it.t],r),0));
}

const categoryIcons={Weapon:'sword',Armor:'shield',Item:'box',Treasure:'gem',Container:'backpack',Foraged:'wheat',Consumable:'flask-round'};
function itemImage(it){
 const fallback=categoryIcons[kinds[it.t]]??'box';
 return it.img?.src?{src:it.img.src,fallback}:fallback;
}
function resourceImage(r,actors){
 if(r.img!=null&&r.img!=='auto')return r.img;
 const [name]=r.rules[0]??[];
 if(name)for(const actor of actors){
  if(actor.linked===false)continue;
  const found=actor.items.find(it=>it.img&&it.img!=='box'&&resourceRule(it,types[it.t],r)===r.rules[0]);
  if(found)return itemImage(found);
 }
 return r.fallback??'box';
}
const treasureStacks=a=>a.items.filter(treasureItem);
function purseSummary(entries,state){
 let copper=0n,slots=0;
 for(const a of entries){
  copper+=a.c.reduce((s,n,d)=>s+BigInt(n??0)*10n**BigInt(d),0n);
  slots+=Math.ceil(a.c.reduce((n,q)=>n+q,0)/(state.perSlot||100));
 }
 return {copper,slots};
}
function treasureSummary(entries,state,itemWeight){
 const treasure=entries.flatMap(treasureStacks);
 return {cp:treasure.reduce((sum,it)=>sum+stackCopper(it),0n),
  weight:treasure.reduce((sum,it)=>sum+itemWeight(it,state.method),0),count:treasure.length};
}
const resourceText=(n,r)=>Number(n.toFixed(4)).toLocaleString(language(),{maximumFractionDigits:4})+(r.unit?' '+r.unit:'');
// Use the same readable snapshot as the counters. Hidden tabs contribute anonymously.
export function partyDetails(state,key,itemWeight){
 const resource=key.startsWith('res:')?state.resources[Number(key.slice(4))]:null;
 const members=resource?state.actors.filter(a=>a.linked&&a.counted):state.actors.slice(0,state.partyIndex);
 const groups=members.filter(a=>!a.hiddenTab).map(a=>[a.label||a.name,[a]]);
 const other=members.filter(a=>a.hiddenTab);
 if(other.length)groups.push([tr('Other members'),other]);
 const rows=[];
 for(const [name,actors] of groups){
  if(resource){
   const n=resourceAmounts(actors,resource,()=>true).reduce((a,b)=>a+b,0);
   if(n)rows.push([name,resourceText(n,resource)]);
  }else if(key==='coin-log'){
   const {copper,slots}=purseSummary(actors,state);
   if(copper)rows.push([name,gold(copper)+' · '+loadUnits(slots,true)]);
  }else if(key==='party-treasure'){
   const {cp,weight,count}=treasureSummary(actors,state,itemWeight);
   if(count)rows.push([name,gold(cp)+' · '+loadUnits(weight,true)]);
  }else if(key==='party-load'){
   const speed=Math.min(...actors.map(a=>a.speed).filter(Number.isFinite));
   if(Number.isFinite(speed))rows.push([name,speed]);
  }
 }
 if(key==='party-load')rows.sort((a,b)=>a[1]-b[1]);
 return rows;
}
function partySummary(state,itemWeight){
 const entries=state.actors.slice(0,state.partyIndex);
 const speeds=entries.map(a=>a.speed).filter(Number.isFinite);
 const {copper,slots}=purseSummary(entries,state);
 const coinWeight=loadUnits(slots,true);
 const coinValue=(copper/100n).toLocaleString(language())+' '+moneyUnit('gp');
 const {cp,weight}=treasureSummary(entries,state,itemWeight);
 const include=i=>state.actors[i].linked&&state.actors[i].counted;
 const resources=state.resources.flatMap((r,index)=>{
  if(!r.enabled)return [];
  const n=resourceAmounts(state.actors,r,include).reduce((a,b)=>a+b,0);
  return [[resourceLabel(r),resourceText(n,r),resourceImage(r,state.actors),index]];
 });

 return {coinWeight,coinValue,partial:state.partial,available:state.actors.some(a=>a.linked),
   speed:speeds.length?Math.min(...speeds):'—',value:gold(cp),weight:loadUnits(weight,state.method==='slots'),resources};
}

export {partySummary};
export function mountInventory({root,surface,live,signal}) {
const scrollArea=surface;
if(live.pc)surface.dataset.pc='true';
const $=id=>root.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const glyphs={
 consume:'<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M8 3h8v3H8zM10 6v4a6.5 6.5 0 1 0 4 0V6"/><path d="M6 15q3-2 6 0t6 0"/></g><circle cx="11" cy="18" r="1"/>',
 splitZero:'<path d="M3 4h18v6H3zM3 14h10v6H3z" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="18" cy="17" rx="3" ry="4" fill="none" stroke="currentColor" stroke-width="2"/>',
 maximize:'<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M3 8h18"/>',
 restore:'<path d="M8 8V3h13v13h-5"/><rect x="3" y="8" width="13" height="13" rx="1"/>',
 refresh:'<path d="M20 5v6h-6M4 19v-6h6M20 11a8 8 0 0 0-15-3M4 13a8 8 0 0 0 15 3" stroke-linecap="round" stroke-linejoin="round"/>',
 bolt:'<path d="M13 1 4 14h6l-1 9 11-14h-7l2-8z"/>',
 person:'<circle cx="12" cy="3.5" r="2.8"/><path d="M7 7h10l4 8-2.8 1.3-3-5-.1 4L17 23h-3.5L12 16l-1.5 7H7l1.9-7.7-.1-4-3 5L3 15Z"/>',
 store:'<path d="M3 3h8v6H1l2-6zm10 0h8l2 6H13zM2 11h20v10H2z"/><path d="M9 14h6" stroke="white" stroke-width="1.6"/>',
 load:'<circle cx="12" cy="6" r="3.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M5 8h14l3 13H2z"/>'
};
const icon=n=>glyphs[n]?`<svg viewBox="0 0 24 24" class="i glyph" aria-hidden="true">${glyphs[n]}</svg>`:`<svg aria-hidden="true" class="i"><use href="#i-${esc(n)}"/></svg>`;
const art=n=>n?.src?`<img class="art native-art" src="${esc(n.src)}" alt="" ${n.fallback?'data-item-fallback="'+esc(n.fallback)+'"':''}>`:Number.isInteger(n)?`<span class="art" aria-hidden="true" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%"></span>`:icon(n||'box');
const avatar=i=>db.actors[i]?.img?'<span class="avatar">'+art(db.actors[i].img)+'</span>':i<partyIndex?'<span class="avatar extra-icon">'+icon('user-round')+'</span>':i>partyIndex?'<span class="avatar extra-icon">'+icon(db.actors[i].type==='Horse'?'wheat':'boxes')+'</span>':i===partyIndex?`<span class="chest">${art(4)}</span>`:`<span class="avatar">${art(i)}</span>`;
const btn=(action,body,label='',cls='btn',disabled=false)=>`<button type="button" class="${cls}" data-action="${action}" ${label?'aria-label="'+esc(label)+'" title="'+esc(label)+'"':''} ${disabled?'disabled':''}>${body}</button>`;
const ib=(cmd,symbol,title,cls='square',disabled=false)=>btn(cmd,icon(symbol),title,cls,disabled);
const names=[], coins=[tr("Copper"),tr("Silver"),tr("Gold"),tr("Pellucidium")];
const metals=['#d38b57','#c5c6c7','#ebbe49','#a7dcd5'];
const coin=i=>`<i class="coin" aria-hidden="true" style="--metal:${metals[i]}">${['✤','✥','✦','❖'][i]}</i>`;

const key='dolmenwood-party-inventory';
let db=live.read(),draft,toastTimer,showIndex;
if(live.focusUuid){
 const match=db.tabs.find(i=>db.actors[i].uuid===live.focusUuid);
 if(match!=null)db.active=match;
}
let partyIndex=db.partyIndex,characterIds=[],perSlot=100;
let cachedPlan;
let busy=false,pending=false;
let prefs=live.preferences();
function updatePreferences(next){
 const splitChanged=prefs.splitZero!==next.splitZero;
 const changed=surface.lang!==language();
 const reopen=$('modal').open&&!!$('pref-dragging');
 const languageChanged=prefs.clientLanguage!==next.clientLanguage||prefs.worldLanguage!==next.worldLanguage;
 prefs=next;
 surface.lang=language();
 surface.style.setProperty('--text-scale',String(({115:1.15,130:1.3})[prefs.fontSize]??1));
 surface.classList.toggle('larger-text',Number(prefs.fontSize)>100);
 if($('pref-fontSize'))$('pref-fontSize').value=prefs.fontSize;
 if(changed){
  const active=actor()?.uuid;
  const fresh=live.read();
  const index=fresh.actors.findIndex(a=>a.linked&&a.uuid===active);
  if(fresh.tabs.includes(index))fresh.active=index;
  db=fresh;
  updateRoster();
  render();
 }
 if(splitChanged&&!changed)render();
 if(reopen&&(changed||languageChanged))settings();
 if(!prefs.dragging)finishDrag();
 if(prefs.speedAlerts===false){
  clearWarning();
  root.querySelector('.speed-change')?.classList.remove('speed-change','slower','faster');
 }
 surface.classList.toggle('no-drag',!prefs.dragging);
 $('resources').hidden=!prefs.resources;
 for(const key of ['resources','dragging','speedAlerts','changeAlerts','overlay','startMaximized']){
  const input=$('pref-'+key);
  if(input)input.checked=prefs[key];
 }
 updateDock();
}
function clientSetting(key,label){
 return `<label class="include-row"><input id="pref-${key}" type="checkbox" ${prefs[key]?'checked':''}>${label}</label>`;
}

const gm=()=>db.gm;
const manageGroup=()=>gm()&&!!db.party;
const extra=(i=db.active)=>i>partyIndex;
const attached=i=>!!db.actors[i]&&db.actors[i].linked!==false;
const allowed=i=>attached(i)&&!db.actors[i].hiddenTab;
const counted=i=>attached(i)&&(db.actors[i].counted??(i<partyIndex));
const actorType=i=>i<partyIndex?'Adventurer':i===partyIndex?'Party':db.actors[i].type;
const actor=()=>db.actors[db.active],stash=()=>actor()?.type!=='Adventurer';
const canEdit=()=>!!actor()?.editable;
const canSend=i=>allowed(i)&&(i===partyIndex||db.actors[i].editable);
const transferAllowed=()=>db.active===partyIndex?!db.locked||gm():canSend(db.active);
const slotMode=()=>db.method==='slots';
const unitName=()=>tr(slotMode()?'slots':'coins');
function updateRoster(){
 cachedPlan=undefined;
 partyIndex=db.partyIndex;
 characterIds=Array.from({length:partyIndex},(_,i)=>i);
 perSlot=db.perSlot||100;
 names.splice(0,names.length,...db.actors.map(a=>a.label||a.name));
}
function renderTabs(unread){
 const tabs=$('tabs');
 tabs.classList.toggle('sortable',manageGroup());
 tabs.innerHTML=db.tabs.map(i=>{
  const n=names[i];
  if(!allowed(i))return '';
  const count=unread.filter(note=>note.to===i).length;
  const included=counted(i);
  const title=n+(included?` ${tr("· Included in group resources")}`:` ${tr("· Excluded from group resources")}`);
  const mark=included?`<span class="source-check" title="${tr("Included in group resources")}" aria-hidden="true">`+icon('check')+'</span>':'';
  return `<button data-place="to${i}" data-action="tab:${i}" class="${i===db.active?'current':''} ${extra(i)?'custom-tab':''}" aria-pressed="${i===db.active}" aria-label="${esc(title+unreadLabel(count))}" title="${esc(title)}">${avatar(i)}<span class="tab-name"><span class="tab-label">${esc(n)}</span>${mark}</span>${badge(count)}</button>`;
 }).join('')+
  (manageGroup()?ib('add-section','plus',tr("Add section"),'new-section'):'');
 tabs.classList.toggle('extended',!!tabs.querySelector('.custom-tab')||partyIndex>4);
 const selected=tabs.querySelector('.current');
 if(!selected)return;
 const extraWidth=tabs.querySelector('.new-section')?.offsetWidth||0;
 const {left,right}=tabs.getBoundingClientRect();
 const box=selected.getBoundingClientRect();
 if(box.right>right-extraWidth)tabs.scrollLeft+=box.right-right+extraWidth+6;
 else if(box.left<left)tabs.scrollLeft+=box.left-left-4;
}
function sectionDialog(i){
 if(!manageGroup())return;
 const editing=Number.isInteger(i);
 if(editing&&(!attached(i)||!extra(i)))return;
 const current=editing?db.actors[i]:null;
 const following=db.tabs[db.tabs.indexOf(i)+1];
 const before=editing?following:partyIndex;
 const position=`<label class="spaced"><span class="cap">${tr('Tab position')}</span><select id="section-before">
 ${db.tabs.filter(k=>k!==i).map(k=>`<option value="${k}" ${before===k?'selected':''}>${esc(tr('Before {0}').replace('{0}',()=>names[k]))}</option>`).join('')}
 <option value="-1" ${before==null?'selected':''}>${tr('Last tab')}</option></select></label>`;
 const choices=editing?[]:live.sectionChoices(db);
 const options=choices.map((a,k)=>`<option value="${k}">${esc(a.name)} · ${tr(a.type)}</option>`).join('');
 modal(editing?tr("Edit section"):tr("Add section"),'<form id="form"></form>');
 form(`${editing?`<div class="note">${esc(current.name)} · ${tr(actorType(i))}</div>`:
  `<label><span class="cap">${tr("Inventory")}</span><select id="sectionSource"><option value="new">${tr("Create inventory")}</option>${options?'<optgroup label="'+tr('Link existing actor')+'">'+options+'</optgroup>':''}</select></label>`}
  <label class="spaced"><span class="cap">${tr("Section name")}</span><input id="sectionName" value="${editing?esc(names[i]):''}" placeholder="${tr("Followers, camp, spare gear…")}" maxlength="40" required autocomplete="off"></label>
  <div id="sectionInfo" class="note"></div>
  ${position}
  <label class="include-row"><input type="checkbox" id="sectionCount" ${editing&&counted(i)?'checked':''}>${tr("Include in group resources")}</label>
  <p class="note">${tr("Only include supplies that are travelling with the party.")}</p>
  <div class="flex between">${editing?btn('unlink:'+i,tr("Remove tab"),'','danger'):btn('close',tr("Cancel"))}${submit(editing?tr("Save changes"):tr("Add section"))}</div>`,()=>{
   const title=$('sectionName').value.trim();
   const uuid=editing?current.uuid:choices[$('sectionSource').value]?.uuid;
   if(!title||names.some((n,k)=>attached(k)&&db.actors[k].uuid!==uuid&&normalize(n)===normalize(title))){
    $('sectionName').setCustomValidity(title?tr("This tab name is already in use."):tr("Enter a section name."));
    $('sectionName').reportValidity();return;
   }
   return perform('section',{uuid,editing,title,counted:$('sectionCount').checked,
    before:db.actors[+$('section-before').value]?.uuid??null});
     });
 const field=$('sectionName');
 const showLocation=existing=>{
  const name=existing?.name||field.value.trim()||tr("New inventory");
  $('sectionInfo').textContent=existing
   ?tr("This tab uses the existing inventory. Changing the tab name leaves the actor’s name unchanged.")
   :`${tr("Foundry location · Actors → Party Inventories →")} `+name+` ${tr("(Vehicle)")}`;
 };
 const info=()=>{
  const existing=editing?current:choices[$('sectionSource').value];
  if(!editing){field.value=existing?.label||existing?.name||'';field.setCustomValidity('')}
  field.oninput=()=>{field.setCustomValidity('');showLocation(existing)};
  showLocation(existing);
 };
 if(!editing)$('sectionSource').onchange=info;
 info();field.focus();
}
function unlinkSection(i){
 if(!manageGroup()||!extra(i)||!attached(i))return;
 ask(tr("Remove tab"),tr("Remove “")+names[i]+tr("” from the party view and group totals? The inventory stays available under Add section."),tr("Remove tab"),()=>{
  return perform('unlink',{index:i});
 });
}
function sourcesButton(){
 return manageGroup()?btn('sources',icon('users-round')+tr("Resource sources")+icon('chevron-right'),'','row source-link'):'';
}
function sourcesDialog(){
 if(!manageGroup())return;
 modal(tr("Resource sources"),'<form id="form"></form>');
 form(`<div class="flex between"><b>${tr("Count supplies from")}</b>${btn('pcs-only',tr("PCs only"))}</div>
  <div class="picker source-picker">${names.map((n,i)=>attached(i)?`<label>${avatar(i)}<span class="wrap">${esc(n)}</span><input type="checkbox" value="${i}" ${counted(i)?'checked':''}></label>`:'').join('')}</div>
  <div class="preview" id="sourcePreview" aria-live="polite"></div>
  <p class="note">${tr("This changes supply counters only. Party treasure still counts all adventurers. Redistribution has its own selection.")}</p>
  <div class="flex between">${btn('close',tr("Cancel"))}${submit(tr("Save sources"))}</div>`,()=>{
   return perform('sources',{picks:boxes.map(box=>[+box.value,box.checked])});
  });
 const boxes=Array.from($('form').querySelectorAll('input'));
 const preview=()=>{
  const picked=new Set(boxes.filter(x=>x.checked).map(x=>+x.value));
  $('sourcePreview').innerHTML='<span class="cap">'+picked.size+' '+tr('of')+' '+boxes.length+` ${tr("inventories included")}</span>`+
   db.resources.filter(r=>r.enabled).map(r=>`<div class="flex between wrap"><span>${esc(resourceLabel(r))}</span><b>${fmt(amounts(r,i=>picked.has(i)).reduce((x,y)=>x+y,0),r)}</b></div>`).join('');
 };
 $('form').onchange=preview;
 $('form').querySelector('[data-action="pcs-only"]').onclick=()=>{boxes.forEach(x=>x.checked=+x.value<partyIndex);preview()};
 preview();
}
function storagePanel(){
 if(extra()){
  const a=actor();
  const location=a.created?`${tr("Actors → Party Inventories →")} `:'';
  return panel('boxes',esc(names[db.active]),`<div class="flex storage-info">${avatar(db.active)}<div class="fill wrap">${location}${esc(a.name)} · ${esc(tr(a.type))}<div class="note">${counted(db.active)?tr("Included in group resources"):tr("Excluded from group resources")}</div></div></div>`,manageGroup()?ib('edit-section','pencil',tr("Edit section"),''):'');
 }
 const lockIcon=db.locked?'lock-keyhole':'lock-keyhole-open';
 return panel('package-open',tr("Party Stash"),`<div class="flex between storage-info">${art(4)}<div class="fill">${db.locked?tr("Player withdrawals locked"):tr("Open for withdrawals")}<div class="note">${counted(partyIndex)?tr("Included in group resources"):tr("Excluded from group resources")}</div></div>${gm()?ib('lock',lockIcon,db.locked?tr("Unlock stash"):tr("Lock stash")):icon(lockIcon)}</div>`);
}

updateRoster();
const slots=it=>live.itemWeight(it,db.method);
// Both allowances come from the same row, selected by the more restrictive load.
const tiers=[
 {speed:40,eq:3,st:10},
 {speed:30,eq:5,st:12},
 {speed:20,eq:7,st:14},
 {speed:10,eq:10,st:16}
];
function thresholds(a){
 const eq=a?.load?.equipped?.adj||0,st=a?.load?.stowed?.adj||0;
 return tiers.map(t=>({...t,eq:t.eq+eq,st:t.st+st}));
}
function loadAt(eq,st,a){
 const levels=thresholds(a);
 const tier=levels.find(t=>eq<=t.eq&&st<=t.st);
 const cap=tier??levels.at(-1);
 return {eq,st,speed:tier?.speed??0,eqMax:cap.eq,stMax:cap.st,
   eqFree:tier?tier.eq-eq:0,stFree:tier?tier.st-st:0};
}
// Index each immutable inventory once, retaining the original row numbers
// used by native actions. A fresh Foundry snapshot gets its own index.
const itemIndexes=new WeakMap();
function itemIndex(a){
 const previous=itemIndexes.get(a);
 if(previous)return previous;
 const bags=new Map(),inside=new Map(),groups=new Map(),byId=new Map(),treasures=[];
 for(const [k,it] of a.items.entries()){
  byId.set(it.uid,it);
  if(treasureItem(it))treasures.push(it);
  if(isBag(it)){bags.set(it.bagId,it);continue}
  const place=it.containerId??it.e;
  if(it.containerId){
   if(!inside.has(place))inside.set(place,[]);
   inside.get(place).push(it);
  }
  if(!groups.has(place))groups.set(place,[]);
  (groups.get(place)[it.t]??=[]).push({it,k});
 }
 const result={bags,inside,groups,byId,treasures};
 itemIndexes.set(a,result);
 return result;
}
const parentBag=(it,a=actor())=>it.containerId?itemIndex(a).bags.get(it.containerId):null;
const contents=(bag,a=actor())=>itemIndex(a).inside.get(bag.bagId)??[];
const used=bag=>contents(bag).reduce((n,it)=>n+slots(it),0);
const room=bag=>bag.infiniteCapacity?Infinity:bag.capacitySlots-used(bag);
// Work on copies. A proposal never mutates an inventory before confirmation.

const countCoins=a=>a.c.reduce((x,y)=>x+y,0);
const coinSlots=a=>slotMode()?Math.ceil(countCoins(a)/perSlot):countCoins(a);
const denominations=['cp','sp','gp','pp'];
const pocketValue=a=>a.c.reduce((v,q,i)=>v+stackCopper({q,cost:1,costDenomination:denominations[i]}),0n);
const treasureItems=a=>itemIndex(a).treasures;
const treasureValue=a=>treasureItems(a).reduce((v,it)=>v+stackCopper(it),0n);
const canManage=i=>i>=0&&i<partyIndex&&canSend(i);
const partyIds=()=>characterIds.filter(canManage);
const treasureSlots=a=>treasureItems(a).reduce((n,it)=>n+slots(it),0);
function partyTreasure(){
 const entries=characterIds.map(i=>({i,cp:treasureValue(db.actors[i]),weight:treasureSlots(db.actors[i])}));
 const sum=rows=>rows.reduce((total,row)=>({cp:total.cp+row.cp,weight:total.weight+row.weight}),{cp:0n,weight:0});
 return {entries,all:sum(entries),other:sum(entries.filter(row=>!allowed(row.i)))};
}
const slotText=n=>loadUnits(n,slotMode());
function treasureBadge(){
 const {all}=partyTreasure();
 return btn('party-treasure',
  `<span class="treasure-caption">${tr("Party treasure")}</span><strong>${gold(all.cp)}</strong><span class="treasure-weight">${icon('load')}${slotText(all.weight)}</span>`,
  `${tr("Party treasure ·")} `+gold(all.cp)+' · '+slotText(all.weight)+` ${tr("· Stash excluded")}`,'party-treasure');
}
function treasureBreakdown(){
 const {entries,all,other}=partyTreasure();
 const amounts=({cp,weight})=>`<b>${gold(cp)}</b><span>${slotText(weight)}</span>`;
 const visible=entries.filter(row=>allowed(row.i));
 modal(tr("Party treasure"),`<div class="outcome"><div><span class="small">${tr("Total value")}</span><strong>${gold(all.cp)}</strong></div><div><span class="small">${tr("Total weight")}</span><strong>${slotText(all.weight)}</strong></div></div>
 <div class="treasure-list">${visible.map(row=>btn('tab:'+row.i,avatar(row.i)+'<span>'+esc(names[row.i])+'</span>'+amounts(row),'','row')).join('')}
 ${visible.length===entries.length?'':`<div class="row"><span></span><span>${tr("Other members")}</span>`+amounts(other)+'</div>'}</div>
 <p class="note">${tr("Includes native treasures and items marked as treasure. Excludes unknown values, purses, the Stash and extra sections.")}</p>`);
}

function optimizationBlock(ids){
 if(!slotMode())return tr('Select Slots in the Dolmenwood encumbrance settings to optimize the party inventory.');
 if(ids.length<2)return tr('You need Owner permission on at least two party adventurers. Ask the GM to run this action or check the active party.');
 if(db.partialParty)return tr('You cannot see every adventurer’s speed. Ask the GM to optimize.');
}
function noMovesReason(plan){
 return plan.limitedByOthers?tr('An adventurer outside this selection sets the party’s pace.'):tr('Moving these items would not increase party speed.');
}
// The button and the initial preview share one calculation per Foundry snapshot.
function defaultPlan(ids){
 return cachedPlan??=proposal(ids);
}
function availablePlan(){
 const ids=partyIds();
 if(optimizationBlock(ids))return;
 try{
  const plan=defaultPlan(ids);
  if(plan.moves.length&&plan.next>plan.speed)return plan;
 }catch{
  // A bounded search cannot promise a gain. Keep the action hidden.
 }
}
function partyActions(){
 if(!gm())return '';
 return '<div class="opt-pair">'+btn('give',tr('+ Coins'),tr('The party receives coins'),'optimize give')+
  btn('pay',tr('− Coins'),tr('The party spends coins'),'optimize pay')+'</div>';
}
const movable=(it,a)=>!isBag(it)&&!it.e&&!it.nativeEquipped&&!it.protected&&!parentBag(it,a)?.protected&&it.q>0;
// Unknown items can move without contributing to any treasure totals.
const available=a=>a.items.filter(it=>(it.unknown||treasureItem(it))&&movable(it,a)&&slots(it)>0);
const amountText=c=>c.map((n,d)=>n?n+' '+moneyUnit(denominations[d]):'').filter(Boolean).join(' · ');
function proposal(ids){
 const before=db.actors,after=[];
 const batches=[],moves=[];
 const others=characterIds.filter(i=>!ids.includes(i));
 const fixedSpeed=Math.min(...others.map(i=>stats(before[i]).speed));
 const bins=ids.map((i,owner)=>({owner}));
 const candidates=ids.map(i=>available(before[i]));
 const people=ids.map((i,owner)=>{
  const a=before[i],base=stats(a),items=candidates[owner];
  const load=a.load?.stowed?.current??base.st;
  const fixed=load-coinSlots(a)-items.reduce((n,it)=>n+
   (parentBag(it,a)?.ignoreEncumbrance?0:slots(it)),0);
  const carried=n=>Math.max(0,Number((fixed+n/10).toFixed(8)));
  const speeds=new Map();
  const speed=n=>{
   if(!speeds.has(n))speeds.set(n,live.speedAt(a,carried(n)));
   return speeds.get(n);
  };
  const max=a.load?.stowed?.max??thresholds(a).at(-1).st;
  bins[owner].space=Math.max(0,Math.floor((max-fixed)*10+1e-8));
  for(const bag of a.items.filter(b=>isBag(b)&&b.ignoreEncumbrance&&!b.protected)){
   const fixedBag=contents(bag,a).filter(it=>!items.includes(it)).reduce((n,it)=>n+slots(it),0);
   bins.push({owner,magic:true,bag:bag.bagId,space:bag.infiniteCapacity?Infinity:Math.max(0,Math.round(10*(bag.capacitySlots-fixedBag)))});
  }
  after[i]={...a,c:a.c.slice(),items:a.items.slice()};
  return {current:base.speed,speed};
 });
 const speed=Math.min(fixedSpeed,...people.map(p=>p.current));
 const unchanged={ids,speed,next:speed,moves:[],limitedByOthers:fixedSpeed===speed};
 if(fixedSpeed===speed)return unchanged;
 const byKey=new Map();
 candidates.forEach((items,owner)=>{
  for(const it of items){
   const key=it.charges?Symbol():it.stackKey??JSON.stringify([it.name,it.t,it.w,it.stack,it.cost,it.costDenomination,it.description]);
   if(!byKey.has(key))byKey.set(key,{it,sources:[],q:0,
    weight:Math.round(10*(it.charges?slots(it):it.w)),stack:it.charges?1:it.stack||1,units:it.charges?it.q:1});
   const g=byKey.get(key);
   const magic=bins.findIndex(b=>b.owner===owner&&b.magic&&b.bag===it.containerId);
   const bin=magic<0?owner:magic;
   g.q+=it.q/g.units;
   g.sources.push({from:ids[owner],uid:it.uid,q:it.q,it,bin});
  }
 });
 const groups=[...byKey.values()].filter(g=>g.weight>0);
 // Separate partial stacks may occupy more room than a merged stack.
 const overall=groups.reduce((n,g)=>n+g.weight*g.q,0);
 for(const b of bins)if(b.magic)b.space=Math.min(b.space,overall);
 const plan=planInventory(groups,bins,people,fixedSpeed,ids.map(i=>before[i].c),perSlot);
 if(!plan)return unchanged;
 const {coins,changes}=plan;
 for(const m of coins){
  const from=ids[m.from],to=ids[m.to];
  m.amounts.forEach((q,d)=>{after[from].c[d]-=q;after[to].c[d]+=q});
  moves.push({from,to,amounts:m.amounts});
 }
 // Reserve existing stacks in their original containers first. Only new
 // stacks need a destination, and unchanged items never enter a batch.
 for(const row of changes)for(const c of row){
  c.owner=ids[bins[c.bin].owner];
  if(!c.source)continue;
  const items=after[c.owner].items,index=items.indexOf(c.source.it);
  if(c.q)items[index]={...c.source.it,q:c.q*c.g.units};
  else items.splice(index,1);
 }
 for(const row of changes){
  const sources=[],targets=[],out=[],incoming=[];
  for(const c of row){
   const {g,owner,source}=c,a=after[owner],bin=bins[c.bin];
   if(source)sources.push({from:owner,uid:source.uid,q:source.q});
   let bag=source?parentBag(source.it,before[owner]):null;
   if(c.q){
    const q=c.q*g.units;
    if(!source){
     bag=bin.magic?itemIndex(before[owner]).bags.get(bin.bag):null;
     // A copied stack must use the destination container in the speed preview.
     a.items.push({...g.it,q,e:false,containerId:bag?.bagId});
    }
    targets.push({to:owner,uid:source?.uid,bag:bag?.bagId??'',q});
   }
   const delta=(c.q-c.initial)*g.units;
   (delta<0?out:incoming).push({owner,q:Math.abs(delta),bag});
  }
  batches.push({sources,targets});
  // Pair local merges first so the preview never invents a round trip.
  for(const local of [true,false])for(const src of out)for(const dest of incoming){
   if(!src.q||!dest.q||(src.owner===dest.owner)!==local)continue;
   const q=Math.min(src.q,dest.q);
   moves.push({from:src.owner,to:dest.owner,bag:dest.bag?.name,q,name:row[0].g.it.name});
   src.q-=q;dest.q-=q;
  }
 }
 const loads=ids.map(i=>Math.round(10*available(after[i]).reduce((n,it)=>n+
   (parentBag(it,after[i])?.ignoreEncumbrance?0:slots(it)),coinSlots(after[i]))));
 const next=Math.min(fixedSpeed,...people.map((p,k)=>p.speed(loads[k])));
 if(!(next>speed)||!moves.length)return unchanged;
 return {moves,batches,ids,speed,next};
}

const reasonField=()=>`<label class="spaced"><span class="cap">${tr('Reason (optional)')}</span><input type="text" id="coin-reason" maxlength="160" autocomplete="off"></label>`;
const reason=()=>$('coin-reason')?.value.trim()||'';
const coinHistoryButton=()=>btn('coin-log',tr('Coins'),tr('Last 20 coin transactions'),'coin-history');
function payment(give){
 if(!gm())return;
 const ids=db.actors.flatMap((a,i)=>allowed(i)&&a.hasCoins&&a.editable?[i]:[]);
 const active=ids.includes(db.active)?db.active:ids[0];
 const title=tr(give?'+ Coins':'− Coins');
 if(!ids.length)return modal(title,'<p>'+tr('No editable coin purse is available.')+'</p>'+btn('close',tr('Close')));
 const partyName=i=>i===-1?tr('Outside the party'):names[i];
 function picks(side,selected){
  return `<section><h3 class="cap">${tr(side==='from'?'Paid by':'Received by')}</h3><div class="picker" id="${side}">`+
   [-1,...ids].map(i=>`<label><span class="wrap">${esc(partyName(i))}${i===-1?'':'<small>'+gold(pocketValue(db.actors[i]))+'</small>'}</span><input type="checkbox" value="${i}" ${i===selected?'checked':''}></label>`).join('')+'</div></section>';
 }
 modal(title,'<form id="form" class="payment"></form>');
 const read=side=>Array.from($(side).querySelectorAll('input:checked'),el=>+el.value);
 function input(){return {from:read('from'),to:read('to'),amounts:coins.map((_,d)=>$('pay-'+d).valueAsNumber||0),change:$('exchange').checked}}
 form(`<div class="cap">${tr('Total amount')}</div><div class="pay-amounts">${coins.map((label,d)=>`<label title="${label}">${coin(d)} ${moneyUnit(denominations[d])}<input type="number" aria-label="${label}" id="pay-${d}" min="0" max="999999999" step="1" inputmode="numeric" placeholder="0"></label>`).join('')}</div>
  <label class="include-row"><input id="exchange" type="checkbox">${tr('Pay by value and make change')}</label>
  ${picks('from',give?-1:active)}${picks('to',give?active:-1)}
  ${reasonField()}<div id="review" aria-live="polite"></div>
  <div class="flex between">${btn('close',tr('Cancel'))}${submit(tr('Confirm payment'))}</div>`,()=>{
    if(redraw())perform('settle',{...input(),give,reason:reason()});
  });
 function redraw(event){
  const el=event?.target;
  if(el?.checked&&el.closest('.picker')){
   for(const box of $('form').querySelectorAll('.picker input:checked')){
    if(box===el)continue;
    if(box.value===el.value||box.closest('.picker')===el.closest('.picker')&&(box.value==='-1'||el.value==='-1'))box.checked=false;
   }
  }
  const action=$('form').querySelector('[type=submit]');
  action.disabled=true;
  const args=input();
  if(!args.amounts.some(Boolean)){
   $('review').textContent=tr('Enter an amount to preview the payment.');
   return false;
  }
  try{
   const {debit,credit}=settlement(args,i=>db.actors[i].c);
   const line=(i,amount)=>'<div class="plan-line"><b>'+esc(partyName(i))+'</b><span>'+amount+'</span></div>';
   $('review').innerHTML='<div class="pay-total">'+tr('Total')+' <strong>'+gold(pocketValue({c:args.amounts}))+'</strong></div>'+
     debit.filter(x=>x.out.some(Boolean)).map(x=>line(x.i,'− '+amountText(x.out)+(x.back.some(Boolean)?'<br>+ '+amountText(x.back)+' ('+tr('Change')+')':''))).join('')+
     credit.filter(x=>x.in.some(Boolean)).map(x=>line(x.i,'+ '+amountText(x.in))).join('');
   action.disabled=false;return true;
  }catch(e){$('review').textContent=tr(e.message);return false}
 }
 $('form').oninput=e=>{if(e.target.id!=='coin-reason')redraw(e)};
 redraw();
}

// Keep the write plan intact. Only the two previews group by transfer route.
const enumerate=values=>new Intl.ListFormat(language(),{type:'conjunction'}).format(values);
function routesFor(moves){
 const groups=new Map();
 for(const m of moves){
  const key=m.from+'-'+m.to;
  if(!groups.has(key))groups.set(key,{from:m.from,to:m.to,items:new Map(),coins:[0,0,0,0],count:0});
  const route=groups.get(key);
  if(m.amounts)m.amounts.forEach((v,i)=>route.coins[i]+=v);
  else{
   const name=m.from===m.to&&m.bag?phrase('{0} in {1}',m.name,m.bag):m.name;
   route.items.set(name,(route.items.get(name)??0)+m.q);
   route.count+=m.q;
  }
 }
 return [...groups.values()];
}
function describeRoute(route,details){
 const {from,to,coins,items,count}=route;
 const money=coins.reduce((a,b)=>a+b,0),parts=[];
 if(details){
  for(const [name,q] of items)parts.push(q+' × '+name);
  if(money)parts.push(amountText(coins));
 }else{
  if(count)parts.push(phrase(count===1?'1 item':'{0} items',count));
  if(money)parts.push(phrase(money===1?'1 coin':'{0} coins',money));
 }
 const what=enumerate(parts);
 if(from===to)return phrase('{0} repacks {1}.',names[from],what);
 if(language()==='it'&&/^a/i.test(names[to]))return names[from]+' passa '+what+' ad '+names[to]+'.';
 return phrase('{0} gives {1} to {2}.',names[from],what,names[to]);
}
function redistribution(){
 const eligible=partyIds(),block=optimizationBlock(eligible);
 const title=tr('Optimize');
 if(block)return modal(title,'<p>'+block+'</p>'+btn('close',tr('Close')));
 modal(title,`<details class="participants">
  <summary>${tr("Participants")} <span id="participants"></span></summary>
  <div class="picker">${eligible.map(i=>`<label>${avatar(i)}<span>${esc(names[i])}</span><input type="checkbox" checked value="${i}"></label>`).join('')}</div>
 </details><div id="proposal" aria-live="polite"></div>`);
 let draft='';
 const redraw=()=>{
  if($('coin-reason'))draft=$('coin-reason').value;
  const ids=Array.from($('modal').querySelectorAll('.picker input:checked'),el=>+el.value);
  $('participants').textContent=ids.length+' / '+eligible.length;
  const target=$('proposal');
  if(ids.length<2){target.textContent=tr("Select at least two characters.");return}
  let plan;
  try{plan=ids.length===eligible.length?defaultPlan(ids):proposal(ids)}
  catch(e){console.error(e);target.textContent=tr('Could not verify the best speed. Try selecting fewer characters.');return}
  const {moves,speed,next}=plan;
  if(!moves.length){
   target.innerHTML=`<div class="preview no-gain"><strong>${tr('Party speed')} · ${speed}</strong>${noMovesReason(plan)}</div>${btn('close',tr('Done'))}`;
   return;
  }
  const lines=routesFor(moves).map(r=>`<div class="plan-line route">${esc(describeRoute(r,true))}</div>`).join('');
  target.innerHTML=`<div class="party-gain"><span>${tr('Party speed')}</span><strong>${speed} → ${next}</strong></div>
   ${lines}${moves.some(m=>m.amounts)?reasonField():''}
   <div class="flex between">${btn('close',tr("Cancel"))}<button type="button" class="primary" id="commit">${tr("Apply moves")}</button></div>`;
  if($('coin-reason'))$('coin-reason').value=draft;
  $('commit').onclick=()=>perform('optimize',{...plan,reason:reason()});
 };
 $('modal').querySelectorAll('.picker input').forEach(el=>el.onchange=redraw);
 redraw();
}
function stats(a){
 if(slotMode()&&a.load?.equipped&&a.load.stowed){
  const actual=loadAt(a.load.equipped.current,a.load.stowed.current,a);
  return {...actual,speed:a.speed,base:actual.speed};
 }
 const eq=a.items.filter(it=>it.e).reduce((n,it)=>n+slots(it),0);
 const st=a.items.filter(it=>!it.e&&!parentBag(it,a)?.ignoreEncumbrance).reduce((n,it)=>n+slots(it),0)+coinSlots(a);
 const actual=loadAt(eq,st,a);
 return {...actual,speed:a.speed,base:actual.speed};
}

const amounts=(r,include=counted)=>resourceAmounts(db.actors,r,include);
const fmt=(n,r)=>Number(n.toFixed(4)).toLocaleString(language(),{maximumFractionDigits:4})+(r.unit?' '+esc(r.unit):'');
const total=r=>fmt(amounts(r).reduce((x,y)=>x+y,0),r);
// Keep the event with its log entry. An item ID survives reordering and lets
// View find the right stack even if several items have the same name.
const readKey=()=>key+'-read-'+(db.identity||db.mode);
const readCache=new Map();
function readIds(){
 const k=readKey();
 if(!readCache.has(k)){
  let ids=[];
  try{ids=JSON.parse(localStorage.getItem(k))||[]}catch{}
  readCache.set(k,new Set(Array.isArray(ids)?ids:[]));
 }
 return readCache.get(k);
}
function arrivedItem(note){
 return note&&allowed(note.to)?itemIndex(db.actors[note.to]).byId.get(note.uid):null;
}
function unreadAdditions(){
 if(gm())return [];
 const read=readIds();
 return db.log.map(entry=>entry.addition).filter(n=>n&&!read.has(n.id)&&arrivedItem(n));
}
function markRead(notes){
 if(gm()||!notes.length)return;
 const ids=readIds();
 // A change of party or permissions can temporarily hide recent events.
 for(const note of notes)ids.add(note.id);
 while(ids.size>LOG_LIMIT)ids.delete(ids.values().next().value);
 try{localStorage.setItem(readKey(),JSON.stringify([...ids]))}catch{}
}
const unreadLabel=n=>n?', '+n+(language()==='it'?(n===1?' aggiunta del GM':' aggiunte del GM'):' new GM '+(n===1?'addition':'additions')):'';
const badge=n=>n?`<span class="new-count" aria-hidden="true">${n>99?'99+':n}</span>`:'';
function dismissAlert(){
 clearTimeout(toastTimer);
 $('toast').hidden=true;
 $('toast').classList.remove('gm-alert');
 $('toast').replaceChildren();
}
function showAddition(note){
 const it=arrivedItem(note);
 if(!it)return;
 dismissAlert();
 const toast=$('toast'),dest=names[note.to],title=note.q+' × '+note.name;
 toast.classList.add('gm-alert');
 toast.hidden=false;
 toast.innerHTML=btn('arrival:'+note.id,itemArt(it)+
  `<span class="delivery"><span class="destination">${tr("GM added to")} ${esc(dest)}</span><strong>${esc(title)}</strong></span><span class="view-item">${tr("View")} ${icon('chevron-right')}</span>`,
  `${tr("GM added")} `+title+' '+tr('to')+' '+dest+tr(". View item"),'open-delivery')+
  ib('dismiss-alert','x',tr("Dismiss notification"),'dismiss-alert');
 toastTimer=setTimeout(dismissAlert,8000);
}
function openInventory(to,notes=[]){
 if(!allowed(to))return;
 db.active=to;
 const items=notes.map(arrivedItem).filter(Boolean);
 for(const it of items)collapsed.delete(groupId(it.containerId));
 markRead(notes);
 dismissAlert();closeModal();render();
 scrollArea.scrollTo(0,0);
 const rows=items.map(it=>$('sheet').querySelector('.item[data-action="item:'+actor().items.indexOf(it)+'"]')).filter(Boolean);
 if(!rows.length)return;
 for(const row of rows)row.classList.add('recent-item');
 rows[0].scrollIntoView({block:'center'});
 rows[0].querySelector('.identity')?.focus({preventScroll:true});
 setTimeout(()=>rows.forEach(row=>row.classList.remove('recent-item')),4500);
}
function viewAddition(id){
 const note=db.log.find(entry=>entry.addition?.id===id)?.addition;
 if(!note||!allowed(note.to))return dismissAlert();
 openInventory(note.to,[note]);
}
function say(message){
 dismissAlert();
 $('toast').textContent=message;
 $('toast').hidden=false;
 toastTimer=setTimeout(dismissAlert,2500);
}
function panel(symbol,title,content,action='',cls='',place=''){
 return `<section class="panel ${cls}" ${place?'data-place="'+place+'"':''}><h2>${icon(symbol)}${title}${action}</h2>${content}</section>`;
}
function remainingSlots(n){
 const count=weightText(n);
 return count+' '+(count==='1'?tr('slot left'):tr('slots left'));
}
function speedChart(a,{eq,st,speed,eqFree,stFree,base}){
 const tiers=thresholds(a);
 speed=base??speed;
 const rows=speed?tiers:[...tiers,{speed:0,eq:Infinity,st:Infinity}];
 const eqTier=rows.find(t=>eq<=t.eq),stTier=rows.find(t=>st<=t.st);
 const limiting=t=>t.speed===speed&&speed<tiers[0].speed;
 const eqLimit=limiting(eqTier),stLimit=limiting(stTier);
 const cause=eqLimit&&stLimit?tr("Both loads"):eqLimit?tr("Equipped items"):tr("Stowed items");
 const summary=speed===tiers[0].speed?tr("Full speed · Neither load slows you down."):
  speed===0?cause+` ${tr("exceed the carrying limit.")}`:cause+` ${tr("limit your speed to")} `+speed+'.';
 function side(t,i,key,current){
  const min=i?rows[i-1][key]+1:0,max=t[key];
  const hit=t===current;
  const range=Number.isFinite(max)?min+'–'+max:min+'+';
  const arrow='<svg class="pointer" aria-hidden="true" viewBox="0 0 30 18"><path d="M1 6h17V1l11 8-11 8v-5H1Z"/></svg>';
  return `<div class="band ${key} ${hit?limiting(t)?'hit limiting':'hit':''}">${range}${hit?arrow:''}</div>`;
 }
 const foot=(n,limit,free)=>speed?`<span class="space ${free?'':'limit'}">${remainingSlots(free)}</span>`:`<span class="space limit">${n>limit?loadUnits(n-limit,true)+` ${tr("over limit")}`:tr("Overloaded")}</span>`;
 return `<div class="chart">
 <div class="axis ${eqLimit?'limiting':''}">${tr("Equipped")} <b>${weightText(eq)}/${tiers.at(-1).eq}</b></div><div class="axis mid">${tr("Speed")}</div><div class="axis ${stLimit?'limiting':''}">${tr("Stowed")} <b>${weightText(st)}/${tiers.at(-1).st}</b></div>
 ${rows.map((t,i)=>side(t,i,'eq',eqTier)+`<div class="rate ${t.speed===speed?'selected':''}" ${t.speed===speed?`aria-label="${tr("Current speed")} `+speed+'"':''}>${t.speed}</div>`+side(t,i,'st',stTier)).join('')}
 ${foot(eq,tiers.at(-1).eq,eqFree)}<div class="footmark">✦</div>${foot(st,tiers.at(-1).st,stFree)}
 </div><p class="load-summary ${eqLimit||stLimit?'slower':''}">${summary}</p>`;
}
const loadLabel=n=>`<span class="weight-total" title="${n} ${unitName()}" aria-label="${n} ${unitName()}">${icon('load')}${weightText(n)}</span>`;
function charges(it,full=false){
 if(!(it.charges?.max>0))return '';
 const remaining=Math.max(0,it.charges.max-it.charges.value);
 return `<span class="charges ${remaining?'':'empty-charge'}" title="${remaining} / ${it.charges.max} ${tr('charges remaining')}" aria-label="${remaining} ${tr('of')} ${it.charges.max} ${tr('charges')}">${remaining}${full?' / '+it.charges.max:''}</span>`;
}
function treasureTotal(test,source=treasureItems(actor())){
 const items=source.filter(test);
 if(!items.length)return '';
 const sum=gold(items.reduce((v,it)=>v+stackCopper(it),0n));
 return `<span class="gold-total" title="${tr('Total value in gold pieces')}">${icon('coins')}${sum}</span>`;
}
const personalMark=it=>it.protected?`<span class="personal" title="${tr('Do not distribute')}">${icon('lock-keyhole')}</span>`:'';
function itemArt(it){return art(itemImage(it))}
// Image errors do not bubble. A single capture listener covers all rendered rows and dialogs.
root.addEventListener('error',event=>{
 const img=event.target;
 const fallback=img.dataset?.itemFallback;
 if(img.tagName==='IMG'&&Object.values(categoryIcons).includes(fallback))img.outerHTML=icon(fallback);
},true);
function displayName(it,cls){
 const text=esc(it.name);
 return it.magical?'<span class="'+cls+' magical" title="'+tr('Magical item')+'">'+text+'</span>':'<span class="'+cls+'">'+text+'</span>';
}
function itemLabel(it,priced){
 const name=displayName(it,'item-name');
 if(it.unknown)return `<span class="priced-name">${name}<span class="unknown-mark" title="${tr('Unknown value')}" aria-label="${tr('Unknown value')}">?</span></span>`;
 if(!priced)return name;
 const value=gold(stackCopper(it));
 return `<span class="priced-name">${name}<span class="gold-value" title="${value}" aria-label="${value}">${value}</span></span>`;
}
function quantityControl(it,k){
 if(!live.pc||!canEdit())return `<span class="qty">${it.q}</span>`;
 const button=(action,sign,label,disabled)=>btn(action+':'+k,sign,tr(label)+' · '+it.name,'qty-step',disabled);
 return `<span class="qty quantity-control">${button('dec','−','Decrease',it.q<=0)}<span>${it.q}</span>${button('inc','+','Increase',it.q>=Number.MAX_SAFE_INTEGER)}</span>`;
}
function row(it,k){
 const label=itemLabel(it,treasureItem(it));
 return `<div class="item${slots(it)===0?' weightless':''}" data-action="item:${k}">
 ${btn('item:'+k,itemArt(it)+label+personalMark(it),`${tr("Edit")} `+it.name,'identity')}
 ${canConsumeType(types[it.t])&&canEdit()?ib('consume:'+k,'consume',tr('Use')+' · '+it.name,'consume',it.q<=0):'<span class="detail">'+esc(it.detail)+'</span>'}${charges(it)}<span class="item-weight">${weightText(slots(it))}</span>${quantityControl(it,k)}
 ${stash()?ib('move:'+k,'arrow-right-left',`${tr("Take")} `+it.name,'quick',!transferAllowed()):ib('toggle:'+k,it.e?'store':'person',(it.e?`${tr("Stow")} `:`${tr("Equip")} `)+it.name,'quick',!canEdit())}
 </div>`;
}
const collapsed=new Set();
// Use stable IDs across document refreshes without retaining actor snapshots.
const groupId=bagId=>actor().uuid+'|'+(bagId||'');
function toggleGroup(bagId){
 const id=groupId(bagId);
 if(!collapsed.delete(id))collapsed.add(id);
 render();
}
const splitting=()=>prefs.splitZero&&!stash();
const zeroBag=bag=>splitting()&&slots(bag)===0&&contents(bag).length>0&&contents(bag).every(it=>slots(it)===0);
const inZeroPanel=it=>isBag(it)?zeroBag(it):splitting()&&slots(it)===0;
function bagRow(bag,k,zero=false){
 const closed=collapsed.has(groupId(bag.bagId));
 const load=used(bag),free=room(bag),own=slots(bag);
 return `<div class="item bagrow" data-place="bag${k}" data-action="item:${k}">
 ${btn('item:'+k,itemArt(bag)+itemLabel(bag,treasureItem(bag))+personalMark(bag),`${tr("Edit")} `+bag.name,'identity')}
 ${treasureTotal(it=>treasureItem(it)&&(!splitting()||zero===(slots(it)===0)),contents(bag))}
 <span class="capacity ${free<=0?'atmax':''}">${weightText(load)} / ${bag.infiniteCapacity?'∞':bag.capacitySlots} ${unitName()}${own>0?`<small>${tr('Empty weight')} ${weightText(own)} ${unitName()}</small>`:''}</span>
 ${ib('fold:'+k,closed?'chevron-right':'chevron-down',(closed?`${tr("Expand")} `:`${tr("Collapse")} `)+bag.name,'quick')}
 </div>${closed?'':'<div class="inside" data-place="bag'+k+'">'+(groups(false,bag.bagId,zero)||(contents(bag).length?'<div class="note">'+tr('Contents in Weightless items')+'</div>':'')||'<div class="note" style="padding:8px 14px">'+tr("Empty · Drop items here")+'</div>')+'</div>'}`;
}
function groups(e,id,zero=false){
 const rows=itemIndex(actor()).groups.get(id??e);
 if(!rows)return '';
 return types.map((t,i)=>{
 const entries=splitting()?rows[i]?.filter(({it})=>(slots(it)===0)===zero):rows[i];
 if(!entries?.length)return '';
 const hasCharges=entries.some(({it})=>it.charges?.max>0);
 const chargeHeading=hasCharges?`<span title="${tr('Charges remaining')}" aria-label="${tr('Charges remaining')}">${icon('bolt')}</span>`:'';
 return `<div class="item-block${hasCharges?' with-charges':''}${i<2?' with-detail':canConsumeType(t)&&canEdit()?' with-use':''}"><div class="group ${t}"><b>${t==='Weapon'?tr("Weapons"):tr(t)}</b><span>${tr(['DMG','AC'][i]||'')}</span>${chargeHeading}<span class="item-weight" title="${tr("Weight in")} ${unitName()}" aria-label="${tr("Weight in")} ${unitName()}">${icon('load')}</span><span>${tr("Qty")}</span></div>${entries.map(({it,k})=>row(it,k)).join('')}</div>`;
 }).join('');
}
function slotGauge(e,load){
 // Keep the native tier, but show only item slots on the stowed bar.
 // Reserving purse space on both sides preserves the true remaining room.
 const purse=e?0:coinSlots(actor());
 const current=e?load.eq:Math.max(0,load.st-purse);
 const limit=e?load.eqMax:Math.max(0,load.stMax-purse);
 const over=e?load.eq>load.eqMax:load.st>load.stMax;
 const status=over?' excess':current===limit?' full-load':'';
 const used=weightText(current),max=weightText(limit);
 const pace=load.base?tr('speed')+' '+load.speed:over?tr('Overloaded'):tr('max');
 const label=load.base?phrase('{0} of {1} slots used at speed {2}.',used,max,load.speed):
  phrase('{0} of {1} slots used at maximum capacity.',used,max);
 return `<span class="weight-total slot-limit${status}" title="${esc(label)}" aria-label="${esc(label)}">${used}/${loadUnits(limit,true)}<small>· ${pace}</small></span>`;
}
function slowestMember(){
 return characterIds.reduce((slow,i)=>slow==null||stats(db.actors[i]).speed<stats(db.actors[slow]).speed?i:slow,undefined);
}
function speedControls(load){
 const plan=availablePlan();
 const control=stash()?'':btn('load',`<span>${tr("Speed")}</span><strong>${load.speed}</strong>`,
  tr('Speed')+' '+load.speed+' '+tr('· View encumbrance'),'speed-button'+(plan?' can-optimize':''));
 const action=plan?btn('optimize',tr('Optimize'),tr('Optimize'),'quick-optimize'):'';
 return control||action?`<div class="pace-controls">${control}${action}</div>`:'';
}
function pocketBar(load){
 const speed=speedControls(load);
 if(stash())return speed?'<div class="pocket full">'+speed+'</div>':'';
 const money=coins.map((c,i)=>btn('coin:'+i,coin(i)+`<span>${actor().c[i]}</span><small>${moneyUnit(denominations[i])}</small>`,c+' · '+actor().c[i],'balance')).join('');
 return `<div class="pocket full ${actor().c.some(n=>n>999)?'large-purse':''}">
 ${speed}
 <div class="purse-title">${coinHistoryButton()}${loadLabel(coinSlots(actor()))}</div>
 <div class="purse">${money}</div>
 </div>`;
}
function speedHint(){
 const plan=availablePlan();
 if(!plan)return '';
 const routes=routesFor(plan.moves);
 const summary=routes.map(r=>`<div>${esc(describeRoute(r,false))}</div>`).join('');
 return `<div class="speed-hint"><div><strong>${esc(phrase('The party could reach a speed of {0} with these changes.',plan.next))}</strong>
 ${summary}</div>${btn('optimize',tr('Review moves'),'','quick-optimize')}</div>`;
}
function loadDetails(a){
 if(!slotMode())return `<p>${tr("Dolmenwood method ·")} ${esc(tr(db.method))}</p>
  ${a.load?.max?`<p>${tr("Load ·")} ${a.load.current} / ${a.load.max} ${tr("coins")}</p>`:''}
  <p class="note">${tr("Slot thresholds require the Slots encumbrance method.")}</p>`;
 if(a.type!=='Adventurer')return `<div class="row small"><span>${tr("Equipped")}</span><span>${tr("Stowed")}</span><span>${tr("Speed")}</span></div>
 ${tiers.map((t,i)=>`<div class="row"><span>${i?tiers[i-1].eq+1:0}–${t.eq}</span><span>${i?tiers[i-1].st+1:0}–${t.st}</span><span>${t.speed}</span></div>`).join('')}`;
 return `${speedChart(a,stats(a))}<p class="note">${tr("Solid arrows show what slows you down. The slots left on each side tell you how much more you can carry at this speed.")}</p>
  <p class="note">${tr("Stowed load includes")} ${coinSlots(a)} ${tr("coin slot")}${language()==='it'||coinSlots(a)===1?'':'s'}${tr(". Every")} ${perSlot} ${tr("coins or part thereof uses one slot. Exceeding either carrying limit stops movement.")}</p>`;
}
function speedDialog(selected=db.active){
 const ids=characterIds.filter(allowed);
 const hiddenSlowest=db.actors[selected]?.hiddenTab;
 if(!ids.includes(db.active))ids.push(db.active);
 if(!ids.includes(selected))selected=ids[0];
 const tabs=ids.map(i=>{
  const a=db.actors[i],value=a.type==='Adventurer'?'<b>'+stats(a).speed+'</b>':'';
  return `<button type="button" role="tab" id="speed-tab-${i}" aria-controls="speed-detail" data-member="${i}"><span>${esc(names[i])}</span>${value}</button>`;
 }).join('');
 const notice=hiddenSlowest?'<p class="note">'+tr('The slowest party member has a hidden tab.')+'</p>':'';
 modal(tr("Encumbrance"),`${notice}${speedHint()}<div class="speed-tabs" role="tablist" aria-label="${tr('Party members')}">${tabs}</div>
  <div id="speed-detail" role="tabpanel" tabindex="0"></div>`);
 const buttons=[...$('modal').querySelectorAll('[data-member]')];
 function select(i,focus){
  const current=$('speed-tab-'+i),panel=$('speed-detail');
  for(const tab of buttons){
   tab.setAttribute('aria-selected',String(tab===current));
   tab.tabIndex=tab===current?0:-1;
  }
  panel.setAttribute('aria-labelledby',current.id);
  panel.innerHTML=loadDetails(db.actors[i]);
  if(focus)current.focus({preventScroll:true});
  current.scrollIntoView({block:'nearest',inline:'nearest'});
 }
 buttons.forEach((tab,k)=>{
  tab.onclick=()=>select(ids[k],true);
  tab.onkeydown=event=>{
   const index=({ArrowLeft:(k+ids.length-1)%ids.length,ArrowRight:(k+1)%ids.length,Home:0,End:ids.length-1})[event.key];
   if(index===undefined)return;
   event.preventDefault();
   select(ids[index],true);
  };
 });
 select(selected,false);
}

function weightlessPanel(){
 if(!splitting())return '';
 const section=(name,rows,place)=>rows?'<div class="zero-group" data-place="'+place+'"><div class="zero-title">'+esc(name)+'</div>'+rows+'</div>':'';
 let rows=section(tr('Equipped'),groups(true,null,true),'eq')+section(tr('Stowed'),groups(false,null,true),'st');
 for(const [k,bag] of actor().items.entries()){
  if(!isBag(bag))continue;
  rows+=zeroBag(bag)?bagRow(bag,k,true):section(bag.name,groups(false,bag.bagId,true),'bag'+k);
 }
 if(!rows)return '';
 const heading='<span class="section-title">'+tr('Weightless items')+'</span>'+treasureTotal(inZeroPanel);
 return panel('splitZero',heading,rows,'','weightless-panel');
}
function list(e,load){
 const bags=e?'':actor().items.map((it,k)=>isBag(it)&&!zeroBag(it)?bagRow(it,k):'').join('');
 const loose=groups(e);
 const open=!collapsed.has(groupId());
 const divider=bags&&loose?btn('loose',icon(open?'chevron-down':'chevron-right')+tr("Unsorted"),tr("Toggle unsorted items"),'loose'):'';
 const rows=bags+divider+(open||!bags?loose:'');
 const title=stash()?(extra()?tr("Stored Items"):tr("Shared Stash")):e?tr("Equipped Items"):tr("Stowed Items");
 const weight=stash()||!slotMode()
  ?loadLabel(actor().items.reduce((sum,it)=>sum+(it.e===e&&!parentBag(it)?.ignoreEncumbrance?slots(it):0),0))
  :slotGauge(e,load);
 const heading='<span class="section-title">'+title+'</span><span class="section-totals">'+weight+treasureTotal(it=>it.e===e&&!inZeroPanel(it))+'</span>';
 return panel(stash()?'package-open':e?'person':'store',heading,rows||`<div class="empty">${tr("No items here.")}</div>`,canEdit()?btn('add:'+Number(e),icon('plus'),`${tr("Add to")} `+title,'add-gear'):'',stash()?'full':'',e?'eq':'st');
}

// Render changes can also come from a different client. Compare the same
// inventory only, without animating normal tab switches or unrelated edits.
// Track each readable character by UUID, even while looking at a different
// tab. Initial renders, tab changes and newly visible actors set a baseline.
let priorSpeeds=new Map(),warning,warningTimer;
function clearWarning(){
 clearTimeout(warningTimer);
 warning?.remove();warning=null;
 surface.classList.remove('show-slowdown');
 root.querySelectorAll('.speed-drop').forEach(el=>el.classList.remove('speed-drop'));
}
function highlightWarning(){
 if(!warning)return;
 for(const x of warning.affected){
  const i=db.actors.findIndex((a,k)=>(a.uuid??k)===x.id);
  $('tabs').querySelector('[data-place="to'+i+'"]')?.classList.add('speed-drop');
  if(i===db.active)root.querySelector('.speed-button')?.classList.add('speed-drop');
 }
}
function detectSlowdown(){
 const changes=[],next=new Map();
 for(const [i,a] of db.actors.entries()){
  if(!allowed(i)||actorType(i)!=='Adventurer')continue;
  const speed=a.speed,id=a.uuid??i,old=priorSpeeds.get(id);
  if(!Number.isFinite(speed))continue;
  next.set(id,speed);
  if(speed<old)changes.push({i,id,old,speed});
 }
 priorSpeeds=next;
 if(prefs.speedAlerts===false||!next.size){clearWarning();return}
 if(!changes.length){
  if(warning&&warning.affected.some(x=>next.get(x.id)!==x.speed))clearWarning();
  else if(warning)highlightWarning();
  return;
 }
 clearWarning();
 const tabs=$('tabs');
 surface.classList.toggle('show-slowdown',changes.some(x=>x.i!==db.active));
 const current=changes.find(x=>x.i===db.active);
 const tabFor=x=>tabs.querySelector('[data-place="to'+x.i+'"]');
 for(const change of changes)tabFor(change)?.classList.add('speed-drop');
 const target=current?root.querySelector('.speed-button'):tabFor(changes[0]);
 if(!target)return clearWarning();
 target.classList.add('speed-drop');
 if(!current){
  const area=tabs.getBoundingClientRect(),box=target.getBoundingClientRect();
  const end=area.right-(tabs.querySelector('.new-section')?.offsetWidth??0);
  if(box.left<area.left)tabs.scrollLeft+=box.left-area.left-4;
  else if(box.right>end)tabs.scrollLeft+=box.right-end+4;
 }
 warning=document.createElement('div');
 warning.affected=changes;
 warning.className='slowdown-alert';
 warning.setAttribute('role','status');
 const labels=changes.map(x=>`<span>${esc(names[x.i])} <b>${x.old} → ${x.speed}</b></span>`).join('');
 warning.innerHTML=`<div class="slowdown-frame" aria-hidden="true"></div><div class="slowdown-card"><strong>${tr('Speed reduced')}</strong>${labels}</div>`;
 surface.append(warning);
 const rect=target.getBoundingClientRect(),area=viewRect();
 const frame=warning.firstElementChild;
 frame.style.inset=[rect.top-area.top,area.right-rect.right,area.bottom-rect.bottom,rect.left-area.left]
  .map(n=>Math.max(0,n-3)+'px').join(' ');
 if(rect.top>(area.top+area.bottom)*.5)warning.classList.add('above');
 warningTimer=setTimeout(clearWarning,3200);
}


let lastLoad;
function showSpeedChange(load){
 const id=actor().uuid??db.active,weight=coinSlots(actor());
 const coinBadge=root.querySelector('.purse-title .weight-total, .coin-panel .weight-total');
 if(coinBadge&&lastLoad?.id===id&&weight!==lastLoad.weight&&lastLoad.method===db.method){
  coinBadge.classList.add('weight-change',weight<lastLoad.weight?'lighter':'heavier');
  coinBadge.title=`${tr("Coin weight changed from")} `+lastLoad.weight+' '+tr('to')+' '+slotText(weight);
  coinBadge.setAttribute('aria-label',coinBadge.title);
  setTimeout(()=>coinBadge.classList.remove('weight-change','heavier','lighter'),1150);
 }
 const current={id,weight,method:db.method,speed:load.speed,eq:load.eq,st:load.st,signature:JSON.stringify([actor().c,actor().items.map(i=>[i.uid,i.name,i.e,i.q,i.w,i.containerId])])};
 const previous=lastLoad;
 lastLoad=current;
 if(prefs.speedAlerts===false||stash()||previous?.id!==current.id||previous.speed===current.speed)return;
 if(previous.eq===current.eq&&previous.st===current.st&&previous.signature===current.signature)return;
 const button=root.querySelector('.speed-button');
 if(!button)return;
 button.classList.add('speed-change',current.speed>previous.speed?'faster':'slower');
 button.title=`${tr("Speed changed from")} `+previous.speed+' '+tr('to')+' '+current.speed;
 button.setAttribute('aria-label',button.title+` ${tr("· View encumbrance")}`);
 setTimeout(()=>button.classList.remove('speed-change','faster','slower'),1150);
}
function refreshLive(focus,force=false,snapshot){
 if(signal?.aborted)return;
 const next=snapshot??live.read();
 const activeId=actor()?.uuid;
 const speedTab=$('modal').open&&$('modal').querySelector('.speed-tabs [aria-selected="true"]');
 const logView=$('modal').open&&$('activity-log');
 const scroll=logView?$('modal').scrollTop:0;
 const inspected=speedTab?db.actors[Number(speedTab.dataset.member)]?.uuid:undefined;
 // A stale editor must not remain open after a price is hidden.
 const concealed=($('modal').open||drag)&&next.actors!==db.actors&&next.actors.some(a=>{
  const old=db.actors.find(x=>x.uuid===a.uuid);
  return old&&a.items.some(it=>it.unknown&&!itemIndex(old).byId.get(it.uid)?.unknown);
 });
 const revoked=concealed||(db.gm&&!next.gm)||db.actors.some(old=>old.linked&&!old.hiddenTab&&!next.actors.some(a=>a.linked&&!a.hiddenTab&&old.uuid===a.uuid&&(!old.editable||a.editable)));
 if(!revoked&&(busy||drag||($('modal').open&&!speedTab&&!logView))){pending=true;return}
 if(revoked){closeModal();finishDrag();dismissAlert()}
 pending=false;
 const known=new Set(db.log.map(e=>e.addition?.id));
 const index=next.actors.findIndex(a=>a.linked&&a.uuid===(focus||activeId));
 if(next.tabs.includes(index))next.active=index;
 // A write and its update hook can refresh the very same document. Avoid
 // replacing the speed button mid-animation for log-only updates.
 if(!force&&(next.actors===db.actors||JSON.stringify({...next,log:null})===JSON.stringify({...db,log:null}))){
  if(JSON.stringify(next.log)===JSON.stringify(db.log))return;
  db.log=next.log;db.coinLog=next.coinLog;
  renderHeader(unreadAdditions());
 }else{
  db=next;
  updateRoster();
  render();
  if(speedTab&&!revoked&&db.active>=0)speedDialog(db.actors.findIndex(a=>a.uuid===inspected));
 }
 if(logView&&!revoked){log(logView.dataset.mode==='coins');$('modal').scrollTop=scroll;return}
 const unread=unreadAdditions();
 const delivery=unread.find(n=>!known.has(n.id));
 if(delivery)showAddition(delivery);
 else if($('toast').classList.contains('gm-alert')&&!unread.some(n=>$('toast').querySelector('.open-delivery')?.dataset.action==='arrival:'+n.id))dismissAlert();
}
async function perform(action,data={},reopen=false){
 if(busy)return;
 busy=true;
 surface.classList.add('saving');
 closeModal();
 let result,failure;
 try{result=await live.execute(action,data,db)}
 catch(error){failure=error.message||tr("Could not update the inventory.")}
 finally{
  busy=false;
  surface.classList.remove('saving');
  refreshLive(result?.focus);
 }
 if(signal.aborted)return;
 if(failure)return say(failure);
 if(reopen)return config();
 if(result?.message)say(result.message);
}
function createNative(e,bag){
 if(!canEdit())return;
 modal(`${tr("New item ·")} `+(bag?.name||names[db.active]),'<form id="form"></form>');
 const choices=typeOptions(2,!bag&&!e);
 form(`<label><span class="cap">${tr("Name")}</span><input id="customName" maxlength="80" autocomplete="off" required></label>
 <div class="editor-line">${valueFields({cost:0,costDenomination:'gp'})}<div class="qtybox"><span class="cap">${tr("Quantity")}</span>${step(1,999)}</div></div>
 <label class="spaced"><span class="cap">${tr("Description")}</span><textarea rows="3" id="description" placeholder="${tr("Optional notes…")}" maxlength="4000"></textarea></label>
 <div class="editor-line"><label class="slotbox"><span class="cap">${slotMode()?tr("Weight (slots)"):tr("Weight (coins)")}</span><input id="customSlots" type="number" min="0" step="1" max="99999" value="1" required></label>
 ${slotMode()?`<label class="slotbox"><span class="cap">${tr('Stack size')}</span><input id="newStack" type="number" inputmode="numeric" min="1" value="1" required></label>`:''}
 <label class="price"><span class="cap">${tr("Item type")}</span><select id="newItem">${choices}</select></label></div>
 ${unknownCheck()}${itemExtras()}
 <div class="save-line">${btn('close',tr("Cancel"))}${submit(tr("Create item"))}</div>`,()=>{
  const type=$('newItem').value;
  perform('create',{type,name:$('customName').value.trim(),q:quantity(),
   bag:bag?.bagId,e:!!e,weight:$('customSlots').valueAsNumber,stack:$('newStack')?.valueAsNumber??1,description:$('description').value.trim(),...priceInput(),...extraEdits()});
 });
 let manualWeight=false;
 $('customSlots').addEventListener('input',()=>{manualWeight=true});
 $('newItem').onchange=()=>{
  const container=$('newItem').value==='Container';
  if(!manualWeight)$('customSlots').value=container?'0':'1';
  $('amount').closest('.qtybox').hidden=container;
  $('newStack').closest('label').hidden=container;
  if(container){$('amount').value=1;$('newStack').value=1}
 };
 $('customName').focus();
}

// One set of controls follows the window width, including during a resize.
$('sticky').insertAdjacentHTML('beforeend','<div id="pocket-row"></div>');
$('sticky').insertAdjacentHTML('afterend','<div id="optimizer-row"></div>');
const dock=document.createElement('button');
dock.id='stowed-dock';
dock.type='button';
dock.hidden=true;
dock.dataset.action='jump-st';
dock.dataset.place='st';
dock.setAttribute('aria-label',tr("Go to Stowed Items"));
surface.append(dock);
function viewRect(){
 return root.host.getBoundingClientRect();
}
function updateDock(){
 const header=$('sheet').querySelector('section[data-place=st]>h2');
 const rect=viewRect();
 dock.hidden=!header||stash()||rect.width>740||header.getBoundingClientRect().bottom<=rect.bottom+1;
}
function arrange(){

 updateDock();
}
function jumpStowed(){
 const panel=$('sheet').querySelector('section[data-place=st]');
 if(!panel)return;
 const top=panel.getBoundingClientRect().top-viewRect().top-$('sticky').offsetHeight+$('tabs').offsetHeight-6;
 scrollArea.scrollBy({top,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}
function renderHeader(unread){
  root.querySelector('.subtitle').textContent=tr('Party Inventory');
  root.querySelector('footer span').textContent=tr('Party Inventory')+' v'+game.modules.get(key).version;
  $('tabs').setAttribute('aria-label',tr('Party members'));
  $('resources').setAttribute('aria-label',tr('Group resources'));
  dock.setAttribute('aria-label',tr('Go to Stowed Items'));
  for(let i=0;i<4;i++)coins[i]=tr(['Copper','Silver','Gold','Pellucidium'][i]);
 const split=ib('split-zero','splitZero',tr('Separate weightless items'));
 const resize=live.desktop?ib('window-mode',live.windowed?'maximize':'restore',live.windowed?tr('Maximize inventory'):tr('Restore window')):'';
 $('tools').innerHTML=split+resize+btn('log',icon('history')+`<span>${tr("Activity Log")}</span>`+badge(unread.length),tr("Activity Log")+unreadLabel(unread.length))+ib('settings','settings',tr("Settings"));
 $('tools').querySelector('[data-action="split-zero"]').setAttribute('aria-pressed',String(!!prefs.splitZero));
 if(!live.only&&!live.windowed)$('tools').innerHTML+=ib('exit','x',tr("Return to Foundry"));
 renderTabs(unread);
 highlightWarning();
}
function render(){
 renderHeader(unreadAdditions());
 $('pocket-row').replaceChildren();
 $('optimizer-row').replaceChildren();
 dock.hidden=true;
 if(db.active<0){
  lastLoad=null;priorSpeeds.clear();clearWarning();
  $('sheet').innerHTML=`<div class="empty full">${tr("No accessible inventory. Ask the GM to add your adventurer to the active Party and grant access.")}</div>`;
  $('resources').replaceChildren();$('mode').textContent=live.only?tr("Settings"):live.windowed?tr("Close inventory"):tr("Return to Foundry");
  return true;
 }
 $('resources').innerHTML=[treasureBadge(),...db.resources.map((r,i)=>r.enabled?btn('res:'+i,art(resourceImage(r,db.actors))+`<span class="rname">${esc(resourceLabel(r))}</span><strong>${total(r)}</strong>`+icon('chevron-down'),`${tr("Show")} `+resourceLabel(r),''):'')].filter(Boolean).join('<i class="diamond"></i>');
 const loadStats=stats(actor());
 const coinUI=panel('coins',coinHistoryButton()+loadLabel(coinSlots(actor())),`<div class="coins">${coins.map((c,i)=>btn('coin:'+i,`<span>${c}</span><strong>${coin(i)}${actor().c[i]}</strong>`,c,'')).join('')}</div>`,'','coin-panel');
 if(db.partial)$('resources').insertAdjacentHTML('afterbegin',`<span class="partial" title="${tr("Only readable inventories are included")}">${tr("Partial")}</span>`);
 const linkedPC=extra()&&!stash()?'<div class="full">'+storagePanel()+'</div>':'';
 $('pocket-row').innerHTML=pocketBar(loadStats);
 $('optimizer-row').innerHTML=partyActions();
 const zero=weightlessPanel();
 const left=stash()?storagePanel()+(actor().hasCoins?coinUI:''):list(true,loadStats);
 $('sheet').innerHTML=linkedPC+(zero?'<div class="equipment-stack">'+left+zero+'</div>':left)+list(false,loadStats);
 if(!stash()){
  const weight=$('sheet').querySelector('section[data-place=st] h2 .section-totals').outerHTML;
  dock.innerHTML=icon('store')+tr("Stowed Items")+weight+`<span class="dock-action">${tr("Go to stowed")}</span>`+icon('chevron-down');
 }
 arrange();
 showSpeedChange(loadStats);
 detectSlowdown();
 $('mode').textContent=live.only?tr("Settings"):live.windowed?tr("Close inventory"):tr("Return to Foundry");
 return true;
}
// Preserve the live form (including unsaved fields) when opening a child dialog.
const pages=[];
const dialog=$('modal');
let outside;
function onBackdrop(event){
 const r=dialog.getBoundingClientRect();
 return event.target===dialog&&(event.clientX<r.left||event.clientX>=r.right||
   event.clientY<r.top||event.clientY>=r.bottom);
}
dialog.addEventListener('pointerdown',e=>{
 outside=e.isPrimary&&e.button===0&&onBackdrop(e)?{id:e.pointerId,x:e.clientX,y:e.clientY}:null;
});
function checkBackdrop(e){
 if(outside&&(outside.id!==e.pointerId||!onBackdrop(e)||
    Math.hypot(e.clientX-outside.x,e.clientY-outside.y)>6))outside=null;
}
dialog.addEventListener('pointermove',checkBackdrop);
dialog.addEventListener('pointerup',e=>{
 checkBackdrop(e);
 if(outside)outside.released=true;
});
dialog.addEventListener('pointercancel',()=>{outside=null});
dialog.addEventListener('click',e=>{
 const back=outside?.released&&onBackdrop(e);
 outside=null;
 if(!back||busy)return;
 e.stopPropagation();
 const previous=pages.pop();
 if(!previous)return closeModal();
 dialog.replaceChildren(...previous.nodes);
 dialog.scrollTop=previous.scroll;
 previous.focus?.focus({preventScroll:true});
});
dialog.addEventListener('close',()=>{if(!dialog.open){pages.length=0;outside=null}});
function modal(title,body){
 outside=null;
 if(!dialog.open)pages.length=0;
 dismissAlert();
 $('modal').innerHTML=`<h2 id="modalName">${esc(title)}${ib('close','x',tr("Close"),'')}</h2><div class="inner">${body}</div>`;
 if(!$('modal').open)$('modal').showModal();
 $('modal').scrollTop=0;
}
function closeModal(){$('modal').close()}
function resource(i){
 const r=db.resources[i],values=amounts(r);
 const hidden=values.reduce((sum,n,k)=>sum+(allowed(k)?0:n),0);
 modal(tr("Group Resources"),`<div class="flex big">${art(resourceImage(r,db.actors))}<span class="fill wrap">${esc(resourceLabel(r))}</span>${total(r)}</div>
 <div class="spaced">${names.map((name,k)=>allowed(k)&&counted(k)?btn('tab:'+k,avatar(k)+`<span class="fill wrap">${esc(name)}</span><b>${fmt(values[k],r)}</b>`+icon('chevron-right'),'','row'):'').join('')}
 ${hidden?`<div class="row">${tr("Other members")} <b>${fmt(hidden,r)}</b></div>`:''}</div>
 <p class="note">${r.rules.map(([n,v,t])=>esc(n)+(t?' ('+tr(t)+')':'')+' × '+fmt(v,r)).join(' · ')}</p>
 ${sourcesButton()}${manageGroup()&&gm()?btn('edit:'+i,icon('sliders-horizontal')+tr("Edit resource")):''}`);
}
function step(n,max,min=1){
 return `<div class="step">${ib('less','minus',tr("Decrease"))}<input id="amount" aria-label="${tr("Quantity")}" type="number" inputmode="numeric" min="${min}" max="${max}" required value="${n}">${ib('more','plus',tr("Increase"))}</div>`;
}
function form(body,fn){
 $('form').innerHTML=body;
 const node=$('form'),weight=node.querySelector('#slotWeight,#customSlots');
 // Use whole-number spinner steps while accepting existing fractional weights.
 node.noValidate=!!weight;
 node.onsubmit=event=>{
  event.preventDefault();
  if(weight){
   weight.step='any';
   const valid=node.reportValidity();
   weight.step='1';
   if(!valid)return;
  }
  fn();
 };
}
function quantity(){return $('amount').valueAsNumber}
function stackHint(it){
 if(stash()||!slotMode())return '';
 const {speed,eqFree,stFree}=stats(actor());
 if(!speed)return tr("Overloaded. Reduce your load to move again.");
 if(!it.w)return tr("This item uses no slots.");
 const bag=parentBag(it);
 const free=Math.min(bag?room(bag):Infinity,bag?.ignoreEncumbrance?Infinity:it.e?eqFree:stFree);
 if(free===Infinity)return tr("No slot limit in this container.");
 const more=Math.floor((slots(it)+free)/it.w)*it.stack-it.q;
 return more>0?`${tr("Add up to")} ${more} ${tr("more to this stack and keep speed")} ${speed}.`:bag&&room(bag)<it.w?tr("No room for another unit in this container."):tr("Adding one more would reduce your speed.");
}
const submit=text=>`<button class="primary" type="submit">${text}</button>`;
function unknownCheck(it){
 if(!gm())return '';
 return `<label class="include-row"><input type="checkbox" id="unknown-value" ${it?.unknown?'checked':''}>${tr('Unknown value (hide the price and exclude from treasure until revealed)')}</label>
 ${it?.unknown?`<div class="note" id="appraisal-note">${tr('Clear this box and save to reveal the price.')}</div>`:''}`;
}
function priceInput(){
 if(!$('price'))return {};
 return {cost:$('price').valueAsNumber,costDenomination:$('denom').value,unknown:$('unknown-value')?.checked};
}
async function loadAppraisal(it){
 const input=$('price'),unit=$('denom'),save=$('form').querySelector('[type=submit]');
 input.disabled=unit.disabled=save.disabled=true;
 try{
  const price=await live.readAppraisal(it.appraisal);
  if(!input.isConnected||!gm())return;
  input.value=price.cost;
  unit.value=price.costDenomination;
 }catch(error){
  if(!input.isConnected)return;
  $('appraisal-note').textContent=tr('Price unavailable. Check the GM compendium or enter a new price before saving.');
  $('appraisal-note').classList.add('over');
 }finally{
  input.disabled=unit.disabled=save.disabled=false;
 }
}
function valueFields(it){
 if(it.unknown&&!gm())return '';

 return `<label class="price"><span class="cap">${tr("Value per item")}</span><input id="price" type="number" inputmode="numeric" min="0" max="999999999" step="1" value="${it.unknown?'':it.cost}" required></label>
 <label class="currency"><span class="cap">${tr("Coin")}</span><select id="denom">${['gp','sp','cp','pp'].map(c=>`<option value="${c}" ${it.costDenomination===c?'selected':''}>${moneyUnit(c)}</option>`).join('')}</select></label>`;
}
const moneyText=it=>it.cost+' '+moneyUnit(it.costDenomination);
function showDescriptionLinks(it){
 const box=$('modal').querySelector('.desc');
 if(!box)return;
 if(it.notesHTML && it.description){
  box.innerHTML=formattedNotes(it.notesHTML);
  if(box.firstElementChild)box.classList.add('formatted');
 }
 const editor=$('editNotes');
 if(editor){
  editor.innerHTML=box.innerHTML && it.description ? box.innerHTML : '';
  editor.defaultValue=editor.innerHTML;
  editor.onpaste=event=>{
   event.preventDefault();
   document.execCommand('insertText',false,event.clipboardData.getData('text/plain'));
  };
  editor.ondrop=event=>event.preventDefault();
 }
 descriptionLinks(box,actor().uuid,it.uid,tr,signal);
}
function summary(it){
 const info=[];
 if(it.detail)info.push([it.t===1?tr('AC'):tr("Damage"),esc(it.detail)]);
 if(it.bulk)info.push([tr("Bulk"),esc(tr(it.bulk))]);
 if(it.charges?.max)info.push([tr("Charges"),charges(it,true)]);
 if(isBag(it))info.push([tr("Capacity"),weightText(used(it))+' / '+(it.infiniteCapacity?'∞':it.capacitySlots)]);
 if(!slotMode()||!canEdit())info.push([slotMode()?tr("Slots"):tr("Weight (coins)"),weightText(slots(it))]);
 if(slotMode()&&it.stack>1&&(!canEdit()))info.push([tr("Stack size"),it.stack]);
 if(it.unknown)info.push([tr('Value'),tr('Unknown value')]);
 else if(!canEdit())info.push([tr("Value"),moneyText(it)]);
 return `<div class="item-title">${itemArt(it)}<div class="wrap"><span class="small">${tr(types[it.t])}</span>${displayName(it,'big')}</div></div>
 <div class="desc">${esc(it.description||tr("No description yet."))}</div>
 <div class="facts">${info.map(([label,val])=>`<div><div class="small">${label}</div><b>${val}</b></div>`).join('')}</div>`;
}
function typeOptions(selected,allowContainer){
 return [2,0,1,3,5,6,4].filter(i=>i!==4||allowContainer).map(i=>
  `<option value="${kinds[i]}" ${selected===i?'selected':''}>${tr(types[i])}</option>`).join('');
}
function editFields(it){
 const full=isBag(it)&&contents(it).length>0;
 const allowContainer=isBag(it)||(!it.nativeEquipped&&!it.containerId&&it.q===1);
 const hint=full?tr('Empty this container before changing its type.'):allowContainer?'':tr('Only a single loose, stowed item can become a container.');
 const stack=`<label><span class="cap">${tr('Stack size')}</span><input id="slotStack" type="number" inputmode="numeric" min="1" step="1" value="${it.stack}" required></label>`;
 const weights=slotMode()?`<div class="slot-editor">
 <label><span class="cap">${tr('Weight (slots)')}</span><input id="slotWeight" type="number" inputmode="decimal" min="0" step="1" value="${it.w}" required></label>
 ${isBag(it)?'':stack}<div><span class="cap">${tr('Total slots')}</span><output id="slotTotal" aria-live="polite"></output></div></div>
 <div id="slotStatus" class="note"></div>`:'';
 return weights+`<details class="wording"><summary>${tr('Edit name, type and description')}</summary>
 <label><span class="cap">${tr("Name")}</span><input id="editName" maxlength="160" value="${esc(it.name)}" required></label>
 <label class="spaced"><span class="cap">${tr('Item type')}</span><select id="editType" ${full?'disabled':''}>${typeOptions(it.t,allowContainer)}</select></label>
 ${hint?'<div class="note">'+hint+'</div>':''}
 <div class="note" id="type-warning" hidden>${tr('Changing type creates a replacement item. Its UUID changes and type-specific properties may be lost.')}</div>
 <div class="spaced"><span class="cap" id="notesLabel">${tr("Description")}</span>
 <div id="editNotes" class="formatted" role="textbox" aria-labelledby="notesLabel" aria-multiline="true" contenteditable="true"></div></div></details>`;
}
function itemEdits(it){
 const data={...priceInput(),...extraEdits()};
 if($('editType').value!==kinds[it.t])data.type=$('editType').value;
 if($('slotWeight')){
  data.weight=$('slotWeight').valueAsNumber;
  data.stack=$('slotStack')?.valueAsNumber??it.stack;
 }
 const name=$('editName').value.trim(),notes=$('editNotes');
 if(name!==it.name)data.name=name;
 if(notes.innerHTML!==notes.defaultValue){data.description=notes.innerHTML;data.formatted=true;}
 return data;
}
function watchWeight(it){
 const type=$('editType');
 type.onchange=()=>{
  $('type-warning').hidden=type.value===kinds[it.t];
  const mark=$('mark-treasure');
  if(mark)mark.closest('label').hidden=type.value==='Treasure';
  const container=type.value==='Container';
  if($('amount')){
   $('amount').closest('.qtybox').hidden=container;
   if(container)$('amount').value=1;
  }
  if($('slotStack')){
   $('slotStack').closest('label').hidden=container;
   if(container)$('slotStack').value=1;
  }
  if($('capacity'))$('capacity').closest('label').hidden=!container;
  type.dispatchEvent(new Event('input',{bubbles:true}));
 };
 if(it.unknown&&gm())loadAppraisal(it);
 if(gm()&&it.noteRef)loadGMNote(it.noteRef);
 if(!$('slotWeight'))return;
 const bag=parentBag(it),limit=bag?room(bag)+slots(it):Infinity;
 const update=()=>{
  const w=$('slotWeight').valueAsNumber,stack=$('slotStack')?.valueAsNumber??it.stack;
  const q=$('amount')?quantity():it.q;
  if($('amount'))$('amount').max=Number.isFinite(limit)&&w>0&&stack>0?
   Math.min(9999,Math.floor((limit+1e-8)/w)*stack):9999;
  const valid=Number.isFinite(w)&&w>=0&&Number.isInteger(stack)&&stack>=1&&Number.isInteger(q)&&q>=0;
  const total=valid?slots({...it,w,stack,q}):0;
  const full=total>limit+1e-8;
  $('slotTotal').textContent=valid?Number(total.toFixed(5)).toLocaleString(language()):'—';
  $('slotStatus').textContent=full?tr('This container is full.'):valid&&stack>1?tr('Items in one stack share the listed weight.'):'';
  $('slotStatus').classList.toggle('over',full);
  $('slotWeight').setCustomValidity(full?tr('This container is full.'):'');
  const hint=$('stack-hint');
  if(hint)hint.hidden=w!==it.w||stack!==it.stack||q!==it.q;
 };
 $('form').addEventListener('input',update);
 update();
}


function itemExtras(it){
 const magic='<label class="include-row"><input type="checkbox" id="magical" '+(it?.magical?'checked':'')+'>'+tr('Magical item')+'</label>';
 if(!gm())return magic;
 return magic+'<label class="spaced"><span class="cap">'+tr('GM notes')+'</span><textarea rows="3" maxlength="10000" autocomplete="off" id="gm-note" '+(it?.noteRef?'disabled':'')+'></textarea></label>';
}
async function loadGMNote(reference){
 const field=$('gm-note');
 try{
  const note=await live.readGMNote(reference);
  if(!field.isConnected||!gm())return;
  field.defaultValue=note;
  field.disabled=false;
 }catch{
  if(field.isConnected)field.placeholder=tr('GM notes unavailable. Check the private compendium and its permissions.');
 }
}
function extraEdits(){
 const data={magical:$('magical').checked};
 const field=$('gm-note');
 if(gm()&&field&&!field.disabled&&field.value!==field.defaultValue)data.gmNote=field.value;
 return data;
}
function treasureCheck(it){
 return itemExtras(it)+unknownCheck(it)+(it.t===3||(it.unknown&&!gm())?'':`<label class="include-row mark-treasure"><input type="checkbox" id="mark-treasure" ${it.treasure?'checked':''}>${tr("Mark as treasure (shows its value on the item row)")}</label>`)+
 `<label class="include-row"><input type="checkbox" id="no-distribute" ${it.protected?'checked':''}>${tr('Do not distribute (keeps this item with its owner and may limit optimization)')}</label>`+
 (isBag(it)?'<div class="note">'+tr('Also protects the contents of this container.')+'</div>':'');
}
function bagView(k,bag){
 const load=used(bag);
 modal(names[db.active]+` ${tr("· Container")}`,`${summary(bag)}
 ${canEdit()?'<form id="form"></form>':''}
 ${contents(bag).map(it=>btn('item:'+actor().items.indexOf(it),itemArt(it)+displayName(it,'item-name')+' × '+it.q+' · '+slots(it)+' '+unitName(),'','row')).join('')}
 <div class="flex">${canEdit()?btn('addinside:'+k,tr("Add item")):''}${btn('move:'+k,icon('arrow-right-left')+tr("Transfer"),'','btn',!transferAllowed())}
 ${canEdit()?ib('remove:'+k,'trash-2',tr("Remove container"),'danger'):''}</div>`);
 if(canEdit())form(`<div class="editor-line">${valueFields(bag)}
 <label class="price"><span class="cap">${tr("Capacity")}</span><input id="capacity" type="number" min="${bag.infiniteCapacity?0:Math.ceil(load-1e-8)}" max="9999" value="${bag.capacitySlots}" required></label></div>
 ${editFields(bag)}${treasureCheck(bag)}<div class="save-line">${submit(tr("Save changes"))}</div>`,()=>{
 const n=$('capacity').valueAsNumber;
 return perform('edit',{uid:bag.uid,capacity:n,treasure:$('mark-treasure')?.checked,protected:$('no-distribute').checked,...itemEdits(bag)});
 });
 if(canEdit())watchWeight(bag);
 showDescriptionLinks(bag);
}
function pack(k,idx){
 const a=actor(),it=a.items[k],bag=a.items[idx];
 if(!canEdit()||!it||isBag(it)||!isBag(bag)||it.containerId===bag.bagId)return;
 if(slots(it)>room(bag))return say(bag.name+' · '+room(bag)+' '+unitName()+` ${tr("free,")} `+slots(it)+` ${tr("needed.")}`);
 return perform('equip',{uid:it.uid,bag:bag.bagId,e:false});

}
function itemView(k){
 const it=actor().items[k];
 const notes=unreadAdditions().filter(n=>n.to===db.active&&n.uid===it.uid);
 if(notes.length){markRead(notes);render()}
 if(isBag(it))return bagView(k,it);
 const bag=parentBag(it);
 const maximum=bag&&it.w?Math.min(9999,Math.floor((slots(it)+room(bag))/it.w)*it.stack):9999;
 modal(names[db.active]+' · '+(stash()?tr("Shared items"):it.e?tr("Equipped"):tr("Stowed")),`${summary(it)}
 ${canEdit()?'<form id="form"></form>':`<p>${tr("Quantity:")} `+it.q+'</p>'}
 <div class="flex">${stash()||!canEdit()?'':btn('toggle:'+k,icon(it.e?'store':'person')+(it.e?tr("Stow"):tr("Equip")))}
 ${btn('move:'+k,icon('arrow-right-left')+(stash()?`${tr("Take from")} `+esc(names[db.active]):tr("Transfer")),'','btn',!transferAllowed())}
 ${canEdit()?ib('remove:'+k,'trash-2',tr("Remove item"),'danger'):''}</div>${transferAllowed()?'':db.active===partyIndex?`<p>${tr("Withdrawals are locked.")}</p>`:`<p>${tr("Read-only inventory.")}</p>`}`);
 if(canEdit())form(`<div class="editor-line">${valueFields(it)}<div class="qtybox"><span class="cap">${tr("Quantity")}</span>${step(it.q,maximum,0)}</div></div>
 ${editFields(it)}${treasureCheck(it)}<div class="save-line"><span class="note" id="stack-hint">${stash()?'':stackHint(it)}</span>${submit(tr("Save changes"))}</div>`,()=>{
 const n=quantity();
 return perform('edit',{uid:it.uid,q:n,treasure:$('mark-treasure')?.checked,protected:$('no-distribute').checked,...itemEdits(it)});
 });
 if(canEdit())watchWeight(it);
 showDescriptionLinks(it);
}
function ask(title,body,confirm,fn){
 modal(title,`<p>${esc(body)}</p><form id="form"></form>`);
 form(`<div class="flex between">${btn('close',tr("Cancel"))}${submit(confirm)}</div>`,fn);
}
function targets(isc=false){
 return names.map((n,i)=>canSend(i)&&i!==db.active&&(!isc||db.actors[i].hasCoins)?`<option value="${i}" ${i===partyIndex?'selected':''}>${esc(n)}</option>`:'').join('');
}
function sendItem(k,j,q){
 const a=actor(),it=a.items[k],b=db.actors[j];
 if(!it||!b||!allowed(j)||j===db.active||!transferAllowed()||!Number.isInteger(q)||q<1||q>it.q)return;
 return perform('move',{uid:it.uid,to:j,q});
}
function equip(it,e){
 if(!it||!canEdit()||isBag(it)||(stash()&&e)||(it.e===e&&!it.containerId))return;
 return perform('equip',{uid:it.uid,e});

}
function move(k,isc=false){
 const draft=isc?reason():'';
 const a=actor(),it=a.items[k],n=isc?a.c[k]:it.q,title=isc?coins[k]:it.name;
 if(!transferAllowed()||!n)return;
 const options=targets(isc);
 if(!options)return say(tr("No writable destination is available."));
 modal(`${tr("Transfer ·")} `+names[db.active],`<div class="flex big">${isc?coin(k)+esc(title):itemArt(it)+displayName(it,'item-name')}</div><p>${tr("Available:")} ${n}</p><form id="form"></form>`);
 form(`<label><span class="cap">${tr("Destination")}</span><select id="target">${options}</select></label>
 <div class="flex between">${!isc&&isBag(it)?'<input id="amount" type="number" hidden value="1">':step(1,n)+btn('all',tr("All"))}</div>
 ${isc?reasonField():''}<p class="note">${isc?tr("Coins go directly to the destination purse."):tr("Transferred items arrive stowed.")}</p>
 <div class="flex between">${btn('close',tr("Cancel"))}${submit(tr("Confirm transfer"))}</div>`,()=>{
 const j=+$('target').value,q=quantity();
 if(!allowed(j)||j===db.active||!transferAllowed()||q>n)return;
 if(!isc)return sendItem(k,j,q);
 return perform('money',{k,to:j,q,reason:reason()});
 });
 if(isc)$('coin-reason').value=draft;
}
function coinView(k){
 const draft=$('modal').open?reason():'';
 const a=actor(),n=a.c[k];
 modal(names[db.active]+` ${tr("· Coins")}`,`<div class="flex">${coins.map((name,i)=>btn('coin:'+i,coin(i)+name,'',k===i?'primary':'btn')).join('')}</div>
 <p class="big">${coins[k]} · ${n}</p><form id="form"></form>`);
 form(`${canEdit()?`${reasonField()}<span class="cap">${tr("Balance")}</span><div class="flex between">${step(n,99999,0)}${submit(tr("Save"))}</div>`:''}
 <div class="flex">${btn('money:'+k,icon('arrow-right-left')+`${tr("Transfer")} `+coins[k],'','btn',!n||!transferAllowed())}</div>${transferAllowed()?'':db.active===partyIndex?`<p>${tr("Withdrawals are locked.")}</p>`:`<p>${tr("Read-only inventory.")}</p>`}`,()=>{
 if(!canEdit()||quantity()===n)return closeModal();
 return perform('balance',{k,q:quantity(),reason:reason()});
 });
 if(canEdit())$('coin-reason').value=draft;
}
function memberTabs(){
 if(!manageGroup())return;
 modal(tr('Member tabs'),'<form id="form"></form>');
 const members=db.allTabs.filter(i=>i<partyIndex);
 form(`<p>${tr('Choose which member tabs everyone sees. Hidden members stay in the party and still count toward party totals and speed. They are excluded from transfers and optimization.')}</p>
  <div class="picker source-picker">${members.map(i=>`<label>${avatar(i)}<span class="wrap">${esc(names[i])}</span><input type="checkbox" value="${i}" ${db.actors[i].hiddenTab?'':'checked'}></label>`).join('')}</div>
  <div class="flex between">${btn('settings',tr('Cancel'))}${submit(tr('Save for everyone'))}</div>`,()=>{
    const hidden=Array.from($('form').querySelectorAll('input:not(:checked)'),box=>db.actors[+box.value].uuid);
    perform('memberTabs',{hidden});
  });
}
function settings(){
  const picker=(key,caption,choices)=>`<label class="spaced"><span class="cap">${caption}</span><select id="pref-${key}">${choices.map(([value,name])=>`<option value="${value}" ${value===prefs[key]?'selected':''}>${name}</option>`).join('')}</select></label>`;
  const languages=[['en','English'],['it','Italiano']];
  modal(tr("Settings"),`<p>${tr("Signed in as")} <b>${esc(db.mode)}</b></p>
  ${btn('refresh',icon('refresh')+tr('Refresh inventory'),'','row')}
  <div class="flex language-options">
  ${gm()?picker('worldLanguage',tr('World language'),languages):''}
  ${picker('clientLanguage',tr('This device'),[['default',tr('World default')],...languages])}
  </div>
  ${live.only?`<p class="note">${tr("Inventory-only mode · Managed by your GM.")}</p>`:
   `<label class="include-row"><input type="checkbox" id="auto-open" ${live.autoOpen()?'checked':''}>${tr("Open Party Inventory on join")}</label>`}
  <div class="client-options">
   ${picker('fontSize',tr('Inventory text size'),['100','115','130'].map(n=>[n,n+'%']))}
   ${live.desktop?clientSetting('startMaximized',tr('Open inventory full screen'))+'<div class="note">'+tr('Applies the next time you open the inventory on this desktop.')+'</div>':''}
   ${clientSetting('dragging',tr("Enable item dragging"))}
   <div class="note">${tr("Drag with a mouse or hold briefly on touchscreens.")}</div>
   ${clientSetting('changeAlerts',tr("Coin, resource and consumable animations"))}
   ${clientSetting('speedAlerts',tr('Speed alerts'))}
   <div class="note">${tr('Highlight speed changes and warn when a party member slows down.')}</div>
   ${clientSetting('resources',tr("Show group resources and Party treasure"))}
   ${live.only?'':clientSetting('overlay',tr("Show party overlay in Foundry"))}
   ${live.only?'':picker('overlayMode',tr('Overlay labels'),[['text',tr('Text')],['icons',tr('Icons')]])}
   ${live.only?'':'<div class="flex spaced">'+btn('reset-window',icon('rotate-ccw')+tr('Reset inventory window'))+btn('reset-bar',icon('rotate-ccw')+tr('Reset party overlay'))+'</div>'}
  </div>
  ${gm()?btn('users',icon('user-round')+tr("Inventory-only users")+icon('chevron-right'),'','row'):''}
  ${manageGroup()&&partyIndex?btn('member-tabs',icon('users-round')+tr('Member tabs')+icon('chevron-right'),'','row'):''}
  ${manageGroup()?`<p class="note">${tr('Drag a tab to reorder it for everyone. On touchscreens, hold first. You can also use Alt + Left or Right.')}</p>`+btn('reset-tabs',icon('rotate-ccw')+tr('Reset tab order'),'','row'):''}
  <p class="note">${db.party?tr("A check mark by a name includes that inventory in group resources."):tr("No accessible active Party. Showing available adventurers.")}</p>
  ${sourcesButton()}${manageGroup()?btn('config',icon('sliders-horizontal')+tr("Group Resources")+icon('chevron-right'),'','row'):''}
  ${actor()?btn('load',icon('weight')+tr("Encumbrance")+icon('chevron-right'),'','row'):''}
  <div class="settings-actions">${live.only?btn('logout',tr("Log out"),'','btn sign-out'):btn('exit',live.windowed?tr("Close inventory"):tr("Return to Foundry"))}${btn('close',tr("Close"),'','primary')}</div>`);
  for(const key of ['fontSize','startMaximized','resources','dragging','speedAlerts','changeAlerts','overlay','worldLanguage','clientLanguage','overlayMode']){
   const input=$('pref-'+key);
   if(input)input.onchange=async()=>{
    try{await live.setPreference(key,input.type==='checkbox'?input.checked:input.value)}
    catch(error){console.error(tr("Party Inventory"),error);settings();say(tr("Could not save your preference."))}
   };
  }
  if(!live.only)$('auto-open').onchange=event=>live.setAutoOpen(event.target.checked);
}
function saveResources(){
 return perform('resources',{resources:db.resources},true);
}
function config(){
 modal(tr("Group Resources"),`<div class="flex between">${btn('settings',tr("Settings"))}${btn('edit:-1',icon('plus')+tr("Add resource"),'','primary')}</div>
 ${sourcesButton()}<p class="note">${tr("Check a resource to show it on every tab. Select its name to edit matching items and units.")}</p>
 <div>${db.resources.map((r,i)=>`<div class="row"><input type="checkbox" aria-label="${tr("Show")} ${esc(resourceLabel(r))}" ${r.enabled?'checked':''} data-enabled="${i}">
 ${btn('edit:'+i,art(resourceImage(r,db.actors))+`<span class="wrap fill">${esc(resourceLabel(r))}<br><small>${total(r)}</small></span>`+icon('pencil'),`${tr("Edit")} `+resourceLabel(r),'fill')}
 ${ib('up:'+i,'arrow-up',tr("Move up"),'square',i===0)}${ib('down:'+i,'arrow-down',tr("Move down"),'square',i===db.resources.length-1)}</div>`).join('')||`<p>${tr("No resources configured.")}</p>`}</div>
 <div class="flex">${btn('close',tr("Done"),'','primary fill')}</div>`);
 $('modal').querySelectorAll('[data-enabled]').forEach(x=>x.onchange=()=>{db.resources[x.dataset.enabled].enabled=x.checked;saveResources()});
}
const artOptions=[['auto','First matching item'],[5,'Torch'],[6,'Lantern'],[7,'Food'],[8,'Rope'],[14,'Oil'],[15,'Bow'],[9,'Sword'],[13,'Bag'],[4,'Chest'],['box','Box'],['gem','Gem'],['flask-round','Potion'],['droplet','Water']];
function edit(i){
 showIndex=i;
 draft=i<0?{label:'',unit:'',enabled:true,img:'auto',rules:[['',1,'']]}:JSON.parse(JSON.stringify(db.resources[i]));
 editor();
}
function editor(){
 const d=draft;
 const all=[...new Set(db.actors.filter((a,i)=>attached(i)).flatMap(a=>a.items.map(it=>it.name)))].sort();
 modal(showIndex<0?tr("New Resource"):tr("Edit Resource"),'<form id="form"></form>');
 const rule=(v,i)=>`<div class="rule spaced">
 <div class="flex between"><span class="cap">${tr("Item name")} ${i+1}</span>${ib('delrule:'+i,'trash-2',tr("Remove match"),'square',d.rules.length===1)}</div>
 <input aria-label="${tr("Item name")} ${i+1}" list="matches" placeholder="${tr("Select or type a name")}" required autocomplete="off" maxlength="60" value="${esc(v[0])}">
 <div class="flex" style="margin-top:8px"><label class="fill"><span class="cap">${tr("Item type")}</span><select>${['',...types].map(t=>`<option value="${t}" ${v[2]===t?'selected':''}>${tr(t)||tr("Any type")}</option>`).join('')}</select></label>
 <label class="fill"><span class="cap">${tr("Units per item")}</span><input type="number" step="0.0001" min="0.0001" max="99999" value="${v[1]}" required></label></div></div>`;
 form(`<label><span class="cap">${tr("Resource name")}</span><input id="label" maxlength="28" required value="${esc(resourceLabel(d))}" placeholder="${tr("e.g. Lantern Hours")}"></label>
 <div class="flex"><label class="fill"><span class="cap">${tr("Icon")}</span><select id="img">${artOptions.map(([id,n],i)=>`<option value="${i}" ${d.img===id?'selected':''}>${tr(n)}</option>`).join('')}</select></label>
 <label class="fill"><span class="cap">${tr("Unit (optional)")}</span><input id="unit" maxlength="6" placeholder="${tr("e.g. h")}" value="${esc(d.unit)}"></label></div>
 <datalist id="matches">${all.map(n=>`<option value="${esc(n)}"></option>`).join('')}</datalist>
 ${d.rules.map(rule).join('')}
 <div class="flex">${btn('rule',icon('plus')+tr("Add item name"))}</div>
 <div class="preview" id="preview" aria-live="polite"></div>
 <div class="flex between">${showIndex>=0?ib('delres','trash-2',tr("Delete resource"),'danger'):''}${btn('config',tr("Cancel"))}${submit(tr("Save resource"))}</div>`,()=>{
 if(!readDraft())return;
 draft.label=draft.label.trim();draft.rules.forEach(v=>v[0]=v[0].trim());
 if(showIndex===-1)db.resources.push(draft);else db.resources[showIndex]=draft;
 saveResources();
 });
 $('form').oninput=readDraft;readDraft();
}
function readDraft(){
 const label=$('label').value;draft.label=draft.defaultLabel&&label===tr(draft.defaultLabel)?draft.defaultLabel:label;draft.unit=$('unit').value.trim();draft.iconChoice=true;draft.img=artOptions[+$('img').value][0];
 draft.rules=Array.from(root.querySelectorAll('.rule'),el=>{
 const [name,type,num]=el.querySelectorAll('input,select');
 return [name.value,+num.value,type.value];
 });
 const duplicate=draft.rules.some(([n,v,t],i)=>draft.rules.some(([m,_,u],j)=>j<i&&normalize(n)===normalize(m)&&(!u||!t||t===u)));
 const err=duplicate?tr("Matching rules overlap. Choose one rule per item."):!draft.label.trim()?tr("Enter a resource name."):draft.rules.some(([n,v])=>!n.trim()||v<=0)?tr("Enter an item name and a positive multiplier."):'';
 $('preview').innerHTML=err?esc(err):`<div class="flex between">${art(resourceImage(draft,db.actors))}<span class="fill wrap">${esc(resourceLabel(draft))}</span><b>${total(draft)}</b></div><div class="note">${amounts(draft).map((n,i)=>n?esc(names[i])+' '+fmt(n,draft):'').filter(Boolean).join(' · ')||tr("No matching items in stock.")}</div>`;
 $('form').querySelector('[type=submit]').disabled=!!err;
 return !err;
}
function log(money=false){
 const unread=new Set(money?[]:unreadAdditions());
 const header=unread.size?`<div class="flex between"><b>${unread.size} ${tr("unread")}</b>${btn('read-all',tr("Mark all as read"))}</div>`:'';
 const groups=new Map();
 if(money)for(const entry of db.coinLog){
  if(!gm()&&!entry.ids.every(allowed))continue;
  const key=entry.batch||entry;
  const group=groups.get(key);
  if(group)group.msg+=' '+entry.msg;
  else if(groups.size<20)groups.set(key,{...entry});
 }
 const rows=(money?[...groups.values()]:db.log).map(entry=>{
  const note=entry.addition;
  const arrived=arrivedItem(note);
  const full=gm()||entry.ids.every(allowed);
  // Recipients may see the delivery without being able to inspect its source.
  if(!full&&!arrived)return '';
  const text=full?entry.msg:names[note.to]+` ${tr("· Added")} `+note.q+' × '+note.name;
  const color=/^#[0-9a-f]{6}$/i.test(entry.color)?entry.color:'#634435';
  const [red,green,blue]=color.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
  const backdrop=.2126*red+.7152*green+.0722*blue>.179?'#070503':'#fff';
  const cause=entry.cause?'<strong class="log-cause">'+esc(entry.cause)+'</strong>':'';
  const suffix=entry.reason?' · '+esc(entry.reason):'';
  const label=`<span class="wrap"><span class="activity-meta"><span class="activity-user" style="background:${backdrop};color:${color}">${esc(entry.who)}</span><time>${esc(entry.time)}</time>${entry.worldDate?'<time class="in-world">'+tr('In game')+' · '+esc(entry.worldDate)+'</time>':''}</span>${cause}${esc(text)}${suffix}</span>`;
  if(!arrived)return '<div class="row">'+label+'</div>';
  return btn('arrival:'+note.id,label+(unread.has(note)?`<span class="unread-tag">${tr("New")}</span>`:'')+icon('chevron-right'),'','row delivery-row');
 }).join('');
 const content=rows||`<div class="empty">${tr("No changes yet. Transfers and inventory edits will appear here.")}</div>`;
 modal(tr(money?"Last 20 coin transactions":"Activity Log"),`<div id="activity-log" data-mode="${money?'coins':'all'}">${header}${content}</div>`);
}
function run(action){
 const [cmd,arg]=action.split(':'),k=Number(arg),a=actor(),it=a?.items[k];
 if(busy)return;
 switch(cmd){
 case 'jump-st':jumpStowed();break;
 case 'exit':if(!live.only)live.close();break;
 case 'logout':
  if(live.only)modal(tr('Log out?'),`<p>${tr('Return to the Foundry login screen?')}</p><div class="settings-actions">${btn('settings',tr('Cancel'))}${btn('confirm-logout',tr('Log out'),'','btn sign-out')}</div>`);
  break;
 case 'confirm-logout':if(live.only)live.logOut();break;
 case 'reset-window':live.resetPosition('inventory');break;
 case 'reset-bar':live.resetPosition('bar');break;
 case 'users':
  if(gm()){
   modal(tr("Inventory-only users"),'<div id="user-picker"></div>');
   $('user-picker').append(live.userForm(()=>{
    if(!signal.aborted&&$('user-picker')){settings();say(tr("Saved. Players can reload to apply the change."))}
   }));
  }
  break;
 case 'add-section':sectionDialog();break;
 case 'reset-tabs':if(manageGroup())return perform('tabOrder',{reset:true});break;
 case 'edit-section':sectionDialog(db.active);break;
 case 'unlink':unlinkSection(k);break;
 case 'sources':sourcesDialog();break;
 case 'tab':openInventory(k,unreadAdditions().filter(n=>n.to===k));break;
 case 'arrival':viewAddition(arg);break;
 case 'dismiss-alert':dismissAlert();break;
 case 'read-all':markRead(unreadAdditions());render();log();break;
 case 'close':closeModal();break;
 case 'window-mode':
  if(live.desktop){
   live.toggleWindow();
   renderHeader(unreadAdditions());
   $('mode').textContent=live.windowed?tr('Close inventory'):tr('Return to Foundry');
   $('tools').querySelector('[data-action="window-mode"]').focus({preventScroll:true});
   arrange();
  }
  break;
 case 'split-zero':
  live.setPreference('splitZero',!prefs.splitZero).catch(()=>say(tr('Could not save your preference.')));
  break;
 case 'refresh':
  closeModal();
  live.refresh();
  refreshLive(undefined,true);
  say(tr('Inventory refreshed.'));
  break;
 case 'log':log();break;
 case 'coin-log':log(true);break;
 case 'settings':settings();break;
 case 'member-tabs':memberTabs();break;
 case 'party-treasure':treasureBreakdown();break;
 case 'res':resource(k);break;
 case 'load':speedDialog();break;
 case 'party-load':speedDialog(slowestMember());break;
 case 'consume':
  if(canEdit()&&canConsumeType(types[it?.t])&&it.q>0){
   const prompt=phrase('Use one {0} from {1}’s inventory?',it.name,names[db.active]);
   modal(tr(it.t===5?'Use foraged item':'Use consumable'),'<p>'+esc(prompt)+'</p><div class="note">'+tr("Quantity")+' '+it.q+' → '+(it.q-1)+'</div>'+
    '<div class="settings-actions">'+btn('close',tr('Cancel'))+btn('confirm-use:'+k,tr('Use'),'','primary')+'</div>');
   $('modal').querySelector('.settings-actions [data-action=close]').focus();
  }
  break;
 case 'confirm-use':
  if($('modal').open&&canEdit()&&canConsumeType(types[it?.t])&&it.q>0)perform('consume',{uid:it.uid});
  break;
 case 'dec':case 'inc':
  if(live.pc&&canEdit()&&it&&!isBag(it)&&(cmd==='inc'||it.q>0))perform('quantity',{uid:it.uid,delta:cmd==='inc'?1:-1});
  break;
 case 'item':itemView(k);break;
 case 'loose':toggleGroup();break;
 case 'fold':if(isBag(it))toggleGroup(it.bagId);break;
 case 'pack':pack(k,Number(action.split(':')[2]));break;
 case 'unpack':equip(it,false);break;
 case 'toggle':
 if(!canEdit()||stash()||isBag(it))return;
 equip(it,!it.e);break;
 case 'addinside':if(canEdit()&&isBag(it))createNative(0,it);break;
 case 'add':if(canEdit())createNative(k);break;
 case 'remove':if(canEdit())ask(tr("Remove item"),`${tr("Remove")} `+it.q+' × '+it.name+' '+tr('from')+' '+names[db.active]+'?'+(isBag(it)?` ${tr("Contents will move to Unsorted.")}`:''), tr("Remove"),()=>{
 return perform('remove',{uid:it.uid});
 });break;
 case 'less':case 'more':
  if(cmd==='more')$('amount').stepUp();else $('amount').stepDown();
  $('amount').dispatchEvent(new Event('input',{bubbles:true}));break;
 case 'all':$('amount').value=$('amount').max;break;
 case 'move':move(k);break;
 case 'give':case 'pay':payment(cmd==='give');break;
 case 'optimize':redistribution();break;
 case 'coin':coinView(k);break;
 case 'money':move(k,true);break;
 case 'lock':if(gm())return perform('lock');break;
 case 'config':if(gm())config();break;
 case 'edit':if(gm())edit(k);break;
 case 'up':case 'down':{
 const j=k+(cmd==='down'?1:-1);
 [db.resources[j],db.resources[k]]=[db.resources[k],db.resources[j]];
 saveResources();break}
 case 'delres':ask(tr("Delete resource"),tr("Remove the {0} counter? Inventory items will stay in place.").replace('{0}',()=>resourceLabel(draft)),tr("Delete"),()=>{db.resources.splice(showIndex,1);saveResources()});break;
 case 'delrule':readDraft();draft.rules.splice(k,1);editor();break;
 case 'rule':readDraft();draft.rules.push(['',1,'']);editor();$('modal').scrollTop=$('modal').scrollHeight;break;
 }
}
// Use the same move operations for touch, pen and mouse. The numeric columns
// stay scrollable on phones while grabbing the name or illustration moves a stack.
let drag=null,suppressTap=false;
// Foundry drags use the browser DataTransfer API. They enter through the
// shadow root, independently of touch/pointer moves within the inventory.
if(!live.only){
 let highlighted;
 const unhighlight=()=>{highlighted?.classList.remove('foundry-drop');highlighted=null};
 function receive(event){
  event.preventDefault();
  event.stopPropagation();
  if(drag||busy||$('modal').open||db.active<0){unhighlight();return}
  const zone=event.target.closest('[data-place]');
  const place=zone?.dataset.place??'st';
  const to=place.startsWith('to')?Number(place.slice(2)):db.active;
  const bag=place.startsWith('bag')?actor().items[Number(place.slice(3))]?.bagId:undefined;
  const dest=zone??root.querySelector('section[data-place="st"]');
  if(highlighted!==dest){
   unhighlight();highlighted=dest;dest?.classList.add('foundry-drop');
  }
  if(event.type!=='drop')return;
  unhighlight();
  try{
   const data=live.dropData(event);
   if(data?.type!=='Item'||!data.uuid)return say(tr('Drop an inventory item from Foundry.'));
   if(!canSend(to))return say(tr('You do not have permission for this change.'));
   if(bag)collapsed.delete(groupId(bag));
   perform('drop',{type:'Item',uuid:data.uuid,to,bag,e:place==='eq'});
  }catch(error){console.warn(error);say(tr('Drop an inventory item from Foundry.'))}
 }
 for(const type of ['dragenter','dragover','drop'])root.addEventListener(type,receive);
 root.addEventListener('dragleave',event=>{
  if(!event.relatedTarget||!surface.contains(event.relatedTarget))unhighlight();
 });
 window.addEventListener('dragend',unhighlight,{signal,capture:true});
 window.addEventListener('blur',unhighlight,{signal});
}


// Reorder visual positions only. Keep data-place pointing at the actor's
// original index, including when a player only sees part of the roster.
function moveTab(index,at){
 if(!manageGroup()||busy||at==null)return;
 const next=db.tabs.filter(i=>i!==index);
 const before=db.actors[next[at]]?.uuid??null;
 if(at!==db.tabs.indexOf(index))return perform('tabOrder',{uuid:db.actors[index].uuid,before});
}
function aimTab(d,x,y){
 d.xNow=x;d.yNow=y;
 const rect=viewRect(),tabs=$('tabs'),area=tabs.getBoundingClientRect();
 const edge=area.right-(tabs.querySelector('.new-section')?.offsetWidth??0);
 d.ghost.style.left=Math.max(0,Math.min(rect.width-d.ghost.offsetWidth,x-rect.left-d.grab))+'px';
 d.ghost.style.top=(y-rect.top-(d.touch?d.ghost.offsetHeight+12:16))+'px';
 d.over?.classList.remove('insert-left','insert-right');
 d.at=null;
 if(y<area.top-18||y>area.bottom+22||x<area.left-8||x>area.right+8)return;
 const choices=Array.from(tabs.querySelectorAll('[data-place]')).filter(el=>el!==d.row);
 const pos=choices.findIndex(el=>{
  const r=el.getBoundingClientRect(),toLeft=el.compareDocumentPosition(d.row)&Node.DOCUMENT_POSITION_FOLLOWING;
  return Math.min(x,edge)<r.left+r.width*(toLeft ? .68 : .32);
 });
 d.at=pos<0?choices.length:pos;
 d.over=pos<0?choices.at(-1):choices[pos];
 d.over?.classList.add(pos<0?'insert-right':'insert-left');
}
function pickTab(d){
 if(drag!==d||!d.row.isConnected)return;
 d.armed=true;
 d.row.setPointerCapture(d.id);
 const box=d.row.getBoundingClientRect();
 d.grab=d.x-box.left;
 d.ghost=document.createElement('span');
 d.ghost.className='moving-tab';
 d.ghost.style.width=box.width+'px';
 d.ghost.textContent=names[d.index];
 surface.append(d.ghost);
 d.row.classList.add('tab-origin');
 aimTab(d,d.x,d.y);
 function scroll(){
  if(drag!==d)return;
  const tabs=$('tabs'),area=tabs.getBoundingClientRect(),width=tabs.querySelector('.new-section')?.offsetWidth??0;
  if(d.moved&&d.at!=null){
   const dx=d.xNow>area.right-width-24?6:d.xNow<area.left+24?-6:0;
   if(dx){tabs.scrollLeft+=dx;aimTab(d,d.xNow,d.yNow)}
  }
  requestAnimationFrame(scroll);
 }
 requestAnimationFrame(scroll);
}
root.addEventListener('keydown',e=>{
 const tab=e.target.closest('#tabs [data-place]');
 if(!tab||!manageGroup()||!e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 const index=Number(tab.dataset.place.slice(2)),at=db.tabs.indexOf(index)+(e.key==='ArrowLeft'?-1:1);
 if(at>=0&&at<db.tabs.length)moveTab(index,at)?.then(()=>root.querySelector('[data-place="to'+index+'"]')?.focus());
});

function validPlace(place,d){
 if(!place||d.from!==db.active||!transferAllowed())return false;
 if(place.startsWith('to')){
  const j=Number(place.slice(2));
  return j!==d.from&&canSend(j);
 }
 if(isBag(d.it)||!canEdit())return false;
 if(place.startsWith('bag')){
  const bag=actor().items[Number(place.slice(3))];
  return isBag(bag)&&bag.bagId!==d.it.containerId;
 }
 return place==='eq'?!stash()&&!d.it.e:place==='st'&&(d.it.e||!!d.it.containerId);
}
function beginDrag(d){
 if(drag!==d||!d.row.isConnected)return;
 d.armed=true;
 d.row.setPointerCapture(d.id);
 $('toast').hidden=true;
 surface.classList.add('dragging');
 d.row.classList.add('origin');
 d.ghost=document.createElement('div');
 d.ghost.id='ghost';
 d.ghost.innerHTML=itemArt(d.it)+'<span>'+d.it.q+' × '+esc(d.it.name)+'</span>';
 surface.append(d.ghost);
 if(d.touch){
  d.ghost.classList.add('touch-card');
 }else{
  const box=d.row.getBoundingClientRect();
  d.ghost.classList.add('mouse-card');
  d.ghost.style.width=box.width+'px';
  d.ghost.style.height=box.height+'px';
  d.offset=[d.x-box.left,d.y-box.top];
 }
 // Edge scroll lets a thumb reach a bag above or below the visible list.
 function scrollEdge(){
  if(drag!==d)return;
  if(!d.moved){requestAnimationFrame(scrollEdge);return}
  const edge=$('sticky').getBoundingClientRect().bottom;
  const bottom=viewRect().bottom-(dock.hidden?0:dock.offsetHeight);
  const step=d.yNow>bottom-34&&d.yNow<bottom?7:d.yNow>edge&&d.yNow<edge+28?-7:0;
  if(step){scrollArea.scrollBy(0,step);hoverDrag(d,d.xNow,d.yNow)}
  const tabs=$('tabs'),r=tabs.getBoundingClientRect();
  if(d.yNow>=r.top&&d.yNow<=r.bottom){
   const dx=d.xNow<r.left+26?-5:d.xNow>r.right-26?5:0;
   if(dx){tabs.scrollLeft+=dx;hoverDrag(d,d.xNow,d.yNow)}
  }
  requestAnimationFrame(scrollEdge);
 }
 requestAnimationFrame(scrollEdge);
 if(!stash()&&!isBag(d.it)){
  const bar=document.createElement('div');
  bar.className='dropbar';bar.style.height=$('pocket-row').offsetHeight+'px';
  bar.innerHTML='<button data-place="eq" class="btn">'+icon('person')+`${tr("Equipped")}</button><button data-place="st" class="btn">`+icon('store')+`${tr("Stowed")}</button>`;
  $('sticky').append(bar);
 }
 root.querySelectorAll('[data-place]').forEach(el=>{
  if(validPlace(el.dataset.place,d)){
   el.classList.add('ready');
   if(el.dataset.place.startsWith('bag')&&room(actor().items[Number(el.dataset.place.slice(3))])<slots(d.it))el.classList.add('blocked');
  }
 });
 if(dock.classList.contains('ready'))dock.querySelector('.dock-action')?.replaceChildren(tr("Drop here"));
 hoverDrag(d,d.x,d.y);
}
function hoverDrag(d,x,y){
 d.xNow=x;d.yNow=y;
 const el=root.elementFromPoint(x,y)?.closest('[data-place]');
 d.over?.classList.remove('over');
 d.over=validPlace(el?.dataset.place,d)?el:null;
 d.over?.classList.add('over');
 const g=d.ghost,rect=viewRect();
 if(d.offset){
  g.style.left=(x-rect.left-d.offset[0])+'px';
  g.style.top=(y-rect.top-d.offset[1])+'px';
  return;
 }
 g.style.left=Math.max(4,Math.min(rect.width-g.offsetWidth-4,x-rect.left-g.offsetWidth/2))+'px';
 // Keep the touch preview centred on the contact even as the pinned
 // header moves. Drop detection uses the same unshifted coordinates.
 g.style.top=(y-rect.top)+'px';
 g.classList.toggle('on-target',!!d.over);
}
function finishDrag(event,drop=false){
 if(!drag||(event?.pointerId!=null&&event.pointerId!==drag.id))return;
 const d=drag;drag=null;
 clearTimeout(d.timer);
 if(d.row.hasPointerCapture(d.id))d.row.releasePointerCapture(d.id);
 if(!d.ghost)return;
 suppressTap=d.touch||d.moved;
 drop=drop&&d.moved;
 if(d.tab){
  if(drop)aimTab(d,event.clientX,event.clientY);
  d.over?.classList.remove('insert-left','insert-right');
  d.row.classList.remove('tab-origin');
  d.ghost.remove();
  if(drop)moveTab(d.index,d.at);
  return;
 }
 if(drop)hoverDrag(d,event.clientX,event.clientY);
 const place=d.over?.dataset.place;
 surface.classList.remove('dragging');
 if(dock.classList.contains('ready'))dock.querySelector('.dock-action')?.replaceChildren(tr("Go to stowed"));
 d.row.classList.remove('origin');
 d.ghost.remove();root.querySelector('.dropbar')?.remove();
 root.querySelectorAll('[data-place].ready').forEach(el=>el.classList.remove('ready','over','blocked'));
 if(!drop||!validPlace(place,d)||actor().items[d.index]!==d.it)return;
 const dest=place.startsWith('to')?Number(place.slice(2)):undefined;
 if(dest!=null)sendItem(d.index,dest,d.it.q);
 else if(place.startsWith('bag'))pack(d.index,Number(place.slice(3)));
 else equip(d.it,place==='eq');
}
root.addEventListener('pointerdown',e=>{
 if(drag){finishDrag();return}
 suppressTap=false;
 if(busy||e.button!==0||!e.isPrimary||$('modal').open)return;
 const tab=e.target.closest('#tabs [data-place]');
 if(tab&&manageGroup()&&db.tabs.length>1){
  const d=drag={tab:true,id:e.pointerId,x:e.clientX,y:e.clientY,row:tab,index:Number(tab.dataset.place.slice(2)),touch:e.pointerType==='touch',moved:false};
  if(d.touch)d.timer=setTimeout(()=>pickTab(d),320);
  return;
 }
 if(!prefs.dragging||!transferAllowed())return;
 const row=e.target.closest('.item');
 if(!row||e.target.closest('.quick,.quantity-control,.consume'))return;
 const index=Number(row.dataset.action.split(':')[1]);
 const d=drag={id:e.pointerId,x:e.clientX,y:e.clientY,row,index,it:actor().items[index],from:db.active,touch:e.pointerType==='touch',moved:false};
 if(d.touch)d.timer=setTimeout(()=>beginDrag(d),320);
 else beginDrag(d);
});
root.addEventListener('pointermove',e=>{
 const d=drag;
 if(!d||e.pointerId!==d.id)return;
 if(!d.moved){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<(d.touch?8:3)){
   if(d.armed&&d.touch&&!d.tab)hoverDrag(d,e.clientX,e.clientY);
   return;
  }
  if(d.tab&&!d.touch)pickTab(d);
  if(!d.armed){suppressTap=true;finishDrag();return}
  d.moved=true;
 }
 if(d.tab)aimTab(d,e.clientX,e.clientY);
 else hoverDrag(d,e.clientX,e.clientY);
});
// A quick swipe stays a native pan, including swipes starting on the name.
root.addEventListener('touchmove',e=>{
 if(drag?.armed&&e.cancelable)e.preventDefault();
},{passive:false});
root.addEventListener('contextmenu',e=>{
 if((prefs.dragging&&e.target.closest('.item'))||e.target.closest('#tabs.sortable [data-place]'))e.preventDefault();
});
root.addEventListener('dragstart',e=>{if(e.target.closest('.item, #tabs.sortable [data-place]'))e.preventDefault()});
root.addEventListener('pointerup',e=>finishDrag(e,true));
root.addEventListener('pointercancel',e=>finishDrag(e));
root.addEventListener('lostpointercapture',e=>{if(drag?.row===e.target)finishDrag(e)});
root.addEventListener('keydown',e=>{if(e.key==='Escape')finishDrag()});
window.addEventListener('blur',()=>{finishDrag();resumeUpdates()},{signal});
// A mouse may leave the window before the hold timer fires.
surface.addEventListener('pointerleave',e=>{
 if(drag?.id===e.pointerId&&!drag.ghost){finishDrag(e);resumeUpdates()}
});
signal?.addEventListener('abort',()=>{
 finishDrag();
 clearWarning();
 clearTimeout(toastTimer);
 if($('modal')?.open)$('modal').close();
},{once:true});
root.addEventListener('click',event=>{
 if(suppressTap&&event.detail){event.preventDefault();suppressTap=false;return}
 const el=event.target.closest('[data-action]');
 if(!el||el.disabled)return;
 const action=el.dataset.action;
 const cancelEdit=action==='config'&&el.closest('form');
 const child=dialog.open&&dialog.contains(el)&&!cancelEdit&&
  /^(item|move|money|remove|addinside|consume|member-tabs|users|logout|edit|edit-section|add-section|sources|config|optimize|unlink|delres)(:|$)/.test(action);
 const previous=child&&{nodes:Array.from(dialog.childNodes),scroll:dialog.scrollTop,focus:el};
 run(action);
 if(previous&&dialog.open&&dialog.firstChild!==previous.nodes[0])pages.push(previous);
 if(cancelEdit)pages.pop();
 if(action==='settings')pages.length=0;
});
if(!live.only){
 $('mode').dataset.action='exit';
 root.addEventListener('keydown',event=>{
  if(event.altKey&&event.code==='KeyI')live.close();
 });
}
window.addEventListener('storage',event=>{
 if(event.key===readKey()){
  readCache.delete(event.key);
  if(!$('modal').open&&!drag){dismissAlert();render()}
 }
},{signal});
function resumeUpdates(){
 if(pending)refreshLive();
}
$('modal').addEventListener('close',resumeUpdates);
root.addEventListener('pointerup',resumeUpdates);
root.addEventListener('pointercancel',resumeUpdates);
const layoutObserver=new ResizeObserver(arrange);
layoutObserver.observe(root.host);
layoutObserver.observe($('sheet'));
scrollArea.addEventListener('scroll',updateDock,{passive:true,signal});
signal?.addEventListener('abort',()=>layoutObserver.disconnect(),{once:true});
updatePreferences(prefs);
render();
live.listen(snapshot=>refreshLive(undefined,false,snapshot));
live.focusActor=uuid=>{
 const index=db.tabs.find(i=>db.actors[i].uuid===uuid);
 if(index!=null&&!drag&&!busy&&!$('modal').open)openInventory(index);
};
live.overlayAction=action=>{
 if(busy||drag||$('modal').open||db.active<0)return;
 if(action.startsWith('res:')&&!db.resources[Number(action.slice(4))]?.enabled)return;
 run(action);
};
if(unreadAdditions().length)showAddition(unreadAdditions()[0]);

return updatePreferences;
}
