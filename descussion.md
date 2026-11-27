I reviewed your **ITS 2127 – Advanced Mobile Developer (AMD)** coursework. My recommendation is to build something that is interesting to demonstrate, practical in real life, and achievable within your time.

First, both of your ideas are valid:

1. Barcode / QR Scanner App – Yes, definitely a good choice.
2. Mobile Game – Yes, also possible.
3. Other mobile applications – There are several interesting options.

However, there is one important thing to consider before choosing.

## **1. What does your coursework actually require?**

According to pages 2 and 3 of your assignment, your application must include:

| Requirement                             | Mandatory? |
| --------------------------------------- | ---------- |
| User authentication (Login/Register)    | Yes        |
| CRUD operations                         | Yes        |
| State management (Context, Redux, etc.) | Yes        |
| Navigation (Stack or Tab)               | Yes        |
| API / Backend integration               | Expected   |
| Responsive mobile UI                    | Yes        |
| Android APK or iOS build                | Yes        |
| GitHub repository and README            | Yes        |

You must implement full Create, Read, Update and Delete operations for at least one central data model.

Also, **Viva / Presentation accounts for 40 marks**, so choose a project whose architecture and functionality you can explain confidently.&#x20;

AMD Coursework.pdf



# **2. Your first idea: Barcode & QR Scanner App**

My recommendation – Very good choice

[Ready Barcode Scanner App with Barkoder Flutter SDK](https://images.openai.com/static-rsc-4/yrJZlyakYkifb_KGXCUF7G1Qs5eU--XdooFsGqhC_Bf54CxVsmoet2Q67iXVuOYD4-vog6GhncHTRPJSyDnAqp2ypTEVwS3_yg-qYM2URI0nvBMG2s1xQ9RFdeMI8Kxqu0__NP38-p5HGjsy7akOqnd-JzjdJNET5N8rpC3Y-dc?purpose=inline)

[Mobile Inventory UX for Barcode Scanning & Transfers by UITOP on Dribbble](https://images.openai.com/static-rsc-4/XO2LuXxzlJin6012p2sC_6zlfftdUMABMIvclje_ExmFx4PMFIPpPR7leQBs_RZAhac2fHronQFz5FRe5tth9cpaSa7kCVLBy66DXVbEm3skTCfmehFALTpXLjBEvA7GPwnG41rjU50DDubuRHWNL24J2h9YGzfYjF1LO-Fr1nY?purpose=inline)

[Creador de Códigos QR TR | Generador de QR Profesional para Empresas](https://images.openai.com/static-rsc-4/RdHsGSlCiLZ-rNHKFGxSWptiuaTVvMmI4FfDLElF3u_kyuhJyE7n1kycuaeqUs49-NJTYYXscwaL9o8EuQnA0AQzZMeC1e_avsQ_LEuz9GBg5cXUh6lEXyPtUnAvSOlE4pGdSFw_1yDUIpKaeX3C_4Vbg9xQPCXOUsoyun8oPEo?purpose=inline)

14

I really like this idea because it uses the phone's camera and provides functionality beyond ordinary CRUD applications.

You could develop an application called **ScanStock – Barcode & QR Manager**.

### **Main features**

**1. Authentication**

- User registration
- Login and logout
- User profile

**2. Barcode / QR Scanner**

- Open the phone camera.
- Scan QR codes.
- Scan product barcodes.
- Automatically retrieve product information from your database.
- Display product details.

**3. Barcode / QR Generator**

- Generate QR codes for products.
- Generate barcodes for products.
- Save generated codes.
- Share or download codes.

**4. Product Management (CRUD)**

- Add new products.
- View all products.
- Update product details.
- Delete products.
- Search products by name or barcode.

**5. Scan History**

- View previously scanned items.
- Display scanning date and time.
- Open previously scanned product details.

### **Example workflow**

**Scan a product**

[Barcode Scanning on Smart Devices - Scanbot SDK](https://images.openai.com/static-rsc-4/D3XRiOR2MGLoRBIFtVitLn4YNfowQtOMSaiEabdq0JV-lfcYVjId404Vk_vGnKknP2XKf_IhnD9et_W7ivn6R59_odVi0YswuvYsatax9DluUQDcMDPbQXC7kMxIpSF2tF0tj9roUo_9QnKOi0HDqr4x5aUnqysJvtnrhelc7RM?purpose=inline)

[scanbot.io](https://scanbot.io/blog/barcode-scanning-on-smart-devices/?utm_source=chatgpt.com)

**Product found**

- Product: Logitech Mouse
- Product ID: PRD001
- Barcode: 4891234567890
- Quantity: 15
- Price: Rs. 3,500

Example product information

Found

**Important:** The phone camera can work as a barcode reader inside your application. It won't automatically behave like a USB/Bluetooth barcode scanner that types into another computer application. That would require additional functionality.

### **Technologies you could use**

- React Native + Expo
- Expo Camera / barcode scanning functionality
- Firebase Authentication
- Firebase Firestore
- Context API for state management
- QR and barcode generation libraries

This project covers almost every requirement naturally.

# **3. Your second idea: Mobile Game**

Yes, you can build a game. But I would recommend a game that has more functionality than simply playing and displaying a score.

Here are my suggestions.

## **Game ideas**

[The Questions | Quizzle Quiz App](https://images.openai.com/static-rsc-4/aHe2RnAccrQ03ejf-ysATUuKGCXIjg8nkNCZRqQiHGwuJJvdREzSnNQvutfCTrjrZ7FgEkdYHo8PTt9xHLFUzPDYENB3mqJMy_FBow0emFKLdsmLAxn4CYCLagzrKzX6UWBSAcypuUTTKB6SUBItQMk96nkr4SKtxU1J9ljZ_eE?purpose=inline)

**1. Quiz Battle Game**

Best game option

- Multiple-choice questions.
- Different difficulty levels.
- Countdown timer.
- Score calculation.
- User leaderboard.
- Admin can add, edit and delete questions.

Authentication and CRUD fit naturally into this game.

[Card Match: Flip & Find - Games App | MWM](https://images.openai.com/static-rsc-4/EMagbt1yWWJxbW2fqygc4q2btrGjFNr_SGZZzvsFJxMRAtgWtgLMfCIn3WqZKZd2-L-lDD13N4fDVWVjQF_Sz55XqpX25ggVcHd_v7gKpd-OMWho4TwYp6I0j9u8WX4yUxZSMxfxUrUWKoEPjefQG7xBHs_5ldqMgB2Wow-uxhQ?purpose=inline)

**2. Memory Match Game**

- Flip and match cards.
- Different levels.
- Time tracking.
- Save player scores.
- Leaderboard.
- User game history.

Easier to develop, but needs extra features to demonstrate a complete mobile application.

[Talking Tom Gold Run - APK Download for Android | Aptoide](https://images.openai.com/static-rsc-4/3vxEeNLig-xkiq6ChdSwO0O-Y6a5tkrehR36BmcrbQw5hKS94NU__p_31TCMV2JjRGnkQe5ePQn4k7z-CzP08KHnCJzRrJHqr5bX7pQ_mtnTeR7jgEsh2j-LpdET1kXSiuHFhH25uhcRP6K5x2BBGbLbdOPOCIgVsPFoNqSd72c?purpose=inline)

**3. Endless Runner Game**

- Character movement.
- Obstacles and coins.
- Increasing difficulty.
- High scores.
- Player profiles.
- Leaderboard.

More impressive visually, but game mechanics and animations could take considerable development time.

### **My opinion about building a game**

A game can be impressive during the presentation, but there is one disadvantage.

You still need to implement authentication, CRUD, state management and navigation. You might end up spending most of your time on game mechanics instead of demonstrating the mobile development concepts being assessed.

If you choose a game, I would choose **Quiz Battle**.

# **4. Other application ideas**

Here are some projects I would seriously consider.

[Top 5 App Quản Lý Chi Tiêu Tốt Nhất Cho Người Việt 2026 | Tháp Tài Sản | Tháp Tài Sản](https://images.openai.com/static-rsc-4/YFM7_RwYssGjJChp0YhaMTf_NoOblBJlmC5SpeXoEXtORhA373dkLRv2KZywPYqoojQzwAQ9-moq7gL-mhPrgXRDhy7BPsIJFQroVTngPvHMiR_7Xq0TRCuVbvBN6dBiQUVlwHBQ13EgSoqHuHSIJDWv1AXpqek4INJi7_uSHWg?purpose=inline)

**1. Personal Expense Tracker**

- Add income and expenses.
- Categorize transactions.
- Monthly spending reports.
- Charts and statistics.
- Budget management.
- Transaction CRUD.

Easy to demonstrate requirements

[Study Planner App by Munna Islam 🔥 on Dribbble](https://images.openai.com/static-rsc-4/M7CbJuaoNjqkFWJxD0OqYBnXN8wMic39AhjMFxL1ew7RY2GVZn9yOj8FsL4kCZvcs69h56DS9BLC2INH-1cmgfiOSuZ2wNzMaNfQoQ0bVmkaOlFWprvBdFnbZW3MkZsGXaXaFD5-OmrUuN4kSSv6uumrQxm8D-e8lJa7ZsaOYkg?purpose=inline)

**2. Student Productivity App**

- Manage assignments.
- Create study schedules.
- Set reminders.
- Track completed tasks.
- Manage subjects.
- Progress dashboard.

A practical project with straightforward CRUD.

[Lost and Found Items App :: Behance](https://images.openai.com/static-rsc-4/-AhpGkv1CNfVRGSUEusswQMlusOI2nd13QW-ABPTpH3av6b_8V2AoLtpH7WiHS3OZwjYBrH-Mc5YxgmMiwcm_ylm3e92nXG7OBZdZd4WGcXsRrntsaWy9OxvW_YAUcFkOZgrERrV-oJW-BjnGx-1oKS1xUkJzoMZIVLG4bmTBfM?purpose=inline)

**3. Lost & Found Application**

- Post lost items.
- Post found items.
- Upload item photos.
- Search and filter items.
- Contact item owners.
- Update item status.

Good real-world project

[Healthcare Mobile App by Ronas IT | UI/UX Team on Dribbble](https://images.openai.com/static-rsc-4/n1HlmgsdAPqOMP3cDyAGDBfM9dC6y5bFFt05EC4ommM1F6Vvzj25getUcQw_kgeuBOwRi1zSofe_41yBaBZnUBL8cjmxBd-ARFvwLieUMb6ORGNeBwK9xE2Zy7rRaoZJvJELJPYqVYYzF_7iJ_VE6i_VWIyVSCPnb-B5vc6LM_k?purpose=inline)

**4. Appointment Booking App**

- User registration.
- Browse services.
- Book appointments.
- Cancel or reschedule.
- Admin manages bookings.
- Appointment history.

Good for demonstrating authentication, multiple user roles and database relationships.

[NeoInventory - Complete POS, Inventory Website and Mobile App](https://images.openai.com/static-rsc-4/xdE067ea88rCjcKki910ZlTtAMO3p3PgkmoLd7WImEuN6Fe5im9hqTf8ct4-oRcee7BFE78zKy_-LOIhr5O8gkUKMbmKeaMUWQX8sQDzT3xDJY5JcN9lUpy8ZeKMgOYFJU59NnlVQuh1oOIm5q6oKRLyX-6OKoq_MoBAsOTMydI?purpose=inline)

**5. Smart Inventory Management App**

- Add and manage products.
- Scan product barcodes.
- Generate QR codes.
- Track stock quantities.
- Low-stock notifications.
- Stock movement history.

Combines your scanner idea with a practical business application.

# **5. My final ranking**

Considering development difficulty, coursework requirements, creativity and presentation potential:

| Project                  | Difficulty  | Presentation potential |
| ------------------------ | ----------- | ---------------------- |
| ScanStock (Barcode + QR) | Medium      | Excellent              |
| Quiz Battle              | Medium–High | Excellent              |
| Smart Inventory          | Medium      | Excellent              |
| Lost & Found             | Medium      | Very good              |
| Expense Tracker          | Easy–Medium | Good                   |
| Memory Match             | Easy–Medium | Good                   |
| Endless Runner           | High        | Very good              |

## **6. What I would choose**

My first choice

# **ScanStock**

**Smart Barcode & QR Inventory Scanner**

[Inventory & Sales Tracking Mobile App UI by sk mahmud on Dribbble](https://images.openai.com/static-rsc-4/D0y7HVHfCrR-kYY5vLtM6WGhAlyN4_uXagKJ9RaKSMVlpq3PBwCDwLb19XWkkDfNg-4h-_9hTuykYqtHBvBzKlxBNuNJfc0eB-hhPmpmEmDEcup8TAkf3cYvb1le3twL9qEqmEukLb6YNxuO2z0oMnVBnl5bWGbgKd5f_D9zRmM?purpose=inline)

[dribbble.com](https://dribbble.com/shots/26437151-Inventory-Sales-Tracking-Mobile-App-UI?utm_source=chatgpt.com)

I would combine your first idea with inventory management.

Why?

- It uses native mobile features (camera).
- It has meaningful CRUD operations.
- It requires a proper database.
- It supports authentication.
- It has interesting UI possibilities.
- It is easy to explain during your viva.

Since you've previously worked on the ETec Computers management system, you could also reuse some of your inventory-management knowledge without having to build the same desktop application again.&#x20;

## **7. Let's decide your project**

I want to know which direction interests you most before suggesting the final project architecture.

**1. Which type of application do you prefer?**

Barcode / QR Scanner App

Mobile Game

Business / Management App

Something creative and unique

Other interesting application

**2. What development difficulty do you prefer?**

Easy – Complete without too much complexity

Medium – Good features and professional UI

Advanced – More challenging and impressive

**3. Which backend do you prefer?**

Firebase

Supabase

Node.js + MySQL

No preference – Recommend one

Submit my preferences

After that, I can help you choose a project name, define all features, design the database, plan the screens and create a complete development roadmap using React Native Expo.


# me
**3. Which backend do you prefer?** &#x20;
for this explain to how mobile database worked. can i use loacl databse. is okay to assignment. how it work


Yes! You can use a **local database in a mobile application**, and it can be a very good option, especially if you want your application to work without an internet connection.

Let me explain how mobile databases work, the different options, and whether a local database is suitable for your AMD coursework.

# **1. How does a mobile application database work?**

A mobile application can store data in two main ways:

1. **Local database** – Data is stored inside the phone.
2. **Cloud database** – Data is stored on an online server.

Let's look at the difference.

## **A. Local database (SQLite)**

Works offline

A local database is a database installed or stored within the mobile application's environment.

For example, imagine you build your ScanStock application.

When a user adds a product:

- Product name: Logitech Mouse
- Barcode: 4891234567890
- Quantity: 15
- Price: Rs. 3,500

The application saves that information directly into an SQLite database on the phone.

[SQLite Database in Android](https://images.openai.com/static-rsc-4/GFHc7WqEIN60Aj_-KcYufLc-oG7talE3EYl9Lr9FA-vak_10eKXA-6dTDTqsM7_2nHpXSeVHMnpTj1h_eMAfpqrBPVNJhRxc6qmTprR1a5xZACuHa80dqNxP7Mxel-TOwIOrrPFcJ-iEP6KmcLwnxOE0bdVMIo_hPwsWZafTyE8?purpose=inline)

[topcoder.com](https://www.topcoder.com/thrive/articles/sqlite-database-in-android?utm_source=chatgpt.com)

**How it works:**

1. User opens the application.
2. Application loads data from SQLite.
3. User adds, updates or deletes a product.
4. SQLite updates the database stored on the phone.
5. When the user closes and reopens the application, the data is still available.

You don't need:

- Internet connection.
- Online server.
- Firebase.
- External database hosting.

### **Advantages**

- Works completely offline.
- Fast data access.
- No server hosting costs.
- No internet dependency.
- Good for inventory, notes, expense tracking and scanner applications.

### **Disadvantages**

- Data is stored only on that device.
- Uninstalling the application can result in data loss.
- Multiple users/devices cannot automatically share the same database.
- You need to implement local authentication yourself if you want login functionality.

## **B. Cloud database (Firebase / Supabase)**

Internet-based

A cloud database stores your application data on an online server.

For example, you use Firebase Firestore.

[Firestore by Google | SoftwareOne Marketplace](https://images.openai.com/static-rsc-4/AZxCT1xFPYEjZUMROlVBE_ruVAuThSH_Aue1IjxcxgW7WAVI5hEPWRNE7j9QUp7KQbVCZp1WRJSJrmTrEWzSDcJJj5K7JftjqhJVTa3b45qTYjtzLHqZZC4mp389Q_9RRAUxgxcDc1upbIKEPybno2gq2iTRhpz4-AZcpH78HxA?purpose=inline)

[platform.softwareone.com](https://platform.softwareone.com/product/firestore/PCP-6973-5874?utm_source=chatgpt.com)

**How it works:**

1. User opens the mobile application.
2. User logs in using Firebase Authentication.
3. Application communicates with Firebase.
4. Firebase retrieves the user's products.
5. User adds or updates a product.
6. Firebase saves the information online.
7. Other authorized devices can access the same information.

### **Advantages**

- Access data from multiple devices.
- Online backup.
- User authentication is available.
- Easier to manage multiple users.
- Supports cloud-based data synchronization.

### **Disadvantages**

- Internet is generally required for online operations.
- Requires Firebase configuration.
- Has usage limits and pricing considerations.

Note: Firestore also supports offline caching, so it is possible to read and queue certain changes offline and synchronize them later.

# **2. Can you use a local database for your AMD assignment?**

Let's look at your actual coursework instructions.

According to page 2:

- Data persistence and authentication are required.
- The assignment allows BaaS platforms such as Firebase and Supabase, custom APIs, or mock servers.
- Full CRUD functionality is required.
- Backend is listed as optional in the project requirements.

One important distinction: a mock server is mentioned as an option, but it does not provide persistent data.

**SQLite is not explicitly listed as one of the suggested backend approaches.** However, the assignment doesn't explicitly prohibit local database storage either.

So, my interpretation is:

- SQLite can satisfy the local data-persistence requirement.
- You can implement CRUD operations using SQLite.
- You can implement authentication locally.
- But I would confirm with your lecturer whether a fully local database is accepted as the backend approach before committing to it.

# **3. Can you combine a local database with cloud authentication?**

Absolutely. In fact, this is an interesting architecture.

For example, you can use:

- **Firebase Authentication** – Login and registration.
- **SQLite** – Store product information locally.
- **Expo SQLite** – Connect React Native Expo to SQLite.

[Android Car Management App Project | Justin Choi](https://images.openai.com/static-rsc-4/zz6M2pzjpTJD_wTi3XdkwfRMEyOv5TOt0ohsbDV-8MBZDFOQ8qpornXOtVwRAx43kZwmuoBOPyYRYXFZu7vlY-JzKFVKoiFa9o0HybWtk7VjH8Qy-gghZKX8YGvwrPZTJ3wA9Q_uUwOv4xgN6LaH0DgCqCXB0yLpzviG9AHZsy0?purpose=inline)

[justinchoi21.github.io](https://justinchoi21.github.io/posts/android-car-management-app/?utm_source=chatgpt.com)

### **Example workflow**

Imagine a user opens ScanStock.

**First time:**

1. User registers with email and password.
2. Firebase creates the user account.
3. User logs in.
4. Application opens the dashboard.
5. SQLite database is initialized.

**When adding products:**

1. User scans a barcode.
2. Application retrieves the barcode.
3. User enters product details.
4. Application saves the product into SQLite.
5. Product appears in the inventory list.

**When offline:**

- User can open the application.
- User can scan barcodes.
- User can add products.
- User can update products.
- User can delete products.
- All changes remain saved locally.

Firebase handles authentication, while SQLite handles product data.

One limitation: this architecture does not automatically synchronize product data between different phones. You would need to implement synchronization separately.

# **4. Which database technology should you choose?**

Here is a comparison for your project.

| Technology         | Database location  | Offline support                            | Difficulty  |
| ------------------ | ------------------ | ------------------------------------------ | ----------- |
| SQLite             | Phone              | Excellent                                  | Easy–Medium |
| Firebase Firestore | Cloud              | Yes, with caching                          | Medium      |
| Supabase           | Cloud (PostgreSQL) | Requires additional offline implementation | Medium      |
| Node.js + MySQL    | Your server        | Requires additional offline implementation | Advanced    |

### **Technologies for React Native Expo**

[Free Download SQLite Logo in Vector Formats](https://images.openai.com/static-rsc-4/4xTVn01t1WPxD08-pKJLia1IP4Eg27txL8vqYML4j7hKw2D3oT7c_-pyHXrtJPFliXkMD5H44EGTY8hwILOMR7btgsWrcwdGnmNQUuhlfNLAs4_ujaKWtnUJKdymevunuvjz7kto60B5tNh8kr9s34pMZsPEAlwZ43A_ChinDr4?purpose=inline)

**SQLite + Expo SQLite**

Offline

Best when you want a standalone mobile application with a database stored on the phone.

Documentation: [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/?utm_source=chatgpt.com)

[Firebase Tik Tok Integration | Appy Pie Automate](https://images.openai.com/static-rsc-4/MTy2NzGK3r0h-8-6QIrNdYNdwjVYEbj-nhZbo6Vyuauk9bG0I0Qt5BbwwH90prARHHYKk2eNMA4blyhPD8g-oeEl3rMCCQlzLBzsw0Mlaj7R0I142JwRQQZVfM7be--Qu-QkOmeVhtlPImwogKr2ZUz_rZyh1rHbFXGRoeH2WH0?purpose=inline)

**Firebase**

Cloud

Best when you want authentication, database storage and a relatively straightforward backend.

Documentation: [Firebase documentation](https://firebase.google.com/docs?utm_source=chatgpt.com)

[Vercel: Qué es, cómo funciona y para qué sirve en Vibe Coding](https://images.openai.com/static-rsc-4/aK3jlgb5koW8jvp9csdHApJIyRVc7aIX0rGbUfl1r9wb0KL55TAHB71QfhKpLr9GNeYQdC_B-MBye4IOKTJhH_gCEoYBCeA29ZRUVe_V3yW0wmgIhOtq2Pcjnytlmxl7ngmFU8NKi2N7g4kqGGHoVlZkXMiwo3gqsWgztUr7TYw?purpose=inline)

**Supabase**

Cloud

Best if you prefer relational databases, SQL queries and PostgreSQL.

Documentation: [Supabase documentation](https://supabase.com/docs?utm_source=chatgpt.com)

# **5. My recommendation for your AMD coursework**

I would choose one of these two approaches:

My recommended choice

**Option 1 – Firebase Authentication + Firestore**

- React Native Expo
- Firebase Authentication
- Firebase Firestore
- Context API
- Expo Camera

This is the safest choice against the assignment requirements because authentication and cloud persistence are provided by an explicitly suggested BaaS platform.

**Option 2 – SQLite + Local Authentication**

- React Native Expo
- Expo SQLite
- Local login and registration
- Context API
- Expo Camera

This is a good choice for a fully offline application, but get lecturer approval first.

## **6. One question: How do you want your mobile app to work?**

**A. Internet connection**

Completely offline – No internet required

Online – Internet required

Both – Work offline and synchronize when online

**B. How will users access their data?**

Only on the same phone

Multiple phones should share the same data

Not decided yet

Submit

Your answers will help me recommend the right database architecture before we start building the application.

# me - 
For my AMD mobile application, I prefer: online operation. Data access: multiple. Recommend the database architecture and explain how to implement it using React Native Expo.

For your requirements, I recommend **React Native Expo + Firebase Authentication + Cloud Firestore**.

This is the architecture I would choose for your AMD coursework because you want:

- Online operation.
- Multiple users.
- Multiple phones accessing the same data.
- Secure login and registration.
- Persistent database storage.
- Full CRUD operations.
- A professional mobile application.

You do not need to build your own backend server using Node.js or Spring Boot. Firebase can handle the authentication and database services.

# **1. Recommended architecture**

Recommended for your project

**React Native Expo Mobile App**

Android / iOS

**Frontend**

Screens, components, navigation

**State management**

React Context API

**Firebase**

Backend-as-a-Service (BaaS)

**Firebase Authentication**

Login, registration, logout

**Cloud Firestore**

Products, users, transactions

**Shared Cloud Data**

Accessible to authorized users on different devices

### **How does this work?**

Imagine two employees using your ScanStock application.

[Cleverence Blog & Articles | Warehouse & Inventory Insights](https://images.openai.com/static-rsc-4/hNZ_lEfyyjiPvdnNq9eD_YAWTDdDpCE2ZShIYBO5Fnql_7PTByAEsRwMeNl97wgDzEmBpTo97wUYumyUh8X-POxvIfXd9B6uHpIsXvJHYF5bjzV92b1WBxSFhY82ffeUs-Q8cLcCY39494BOZOrG7AWk24CjZuv6NuViG3qbK-4?purpose=inline)

**Employee A – Phone 1**

- Adds a product.
- Changes stock quantity.

[Inventory management in the cloud with a handy ordering app](https://images.openai.com/static-rsc-4/C8jNQS5eGsOeZHkysXZAEt9sAfmP7NOVmKKVA5H3F9v0ze5lThZbNezFgceJq9abdNP-mo2Mjnfbgr0WctqjF7tF1D1A1Hlo57YSnS37I4NI2mEzK02CqxP_bkxip0wtirlcU2jhpHSar-ArswGWCvTsPeyeYIGHMW5MN0Sm7IQ?purpose=inline)

**Employee B – Phone 2**

- Views the product.
- Searches by barcode.

Both phones communicate with the same Firebase database.

For example:

1. Employee A adds a Logitech Mouse.
2. Firebase saves the product in Firestore.
3. Employee B opens the inventory.
4. The application retrieves the updated product.
5. Employee B can see the new information.

You can also use Firestore real-time listeners so that changes appear automatically without manually refreshing the screen.

# **2. Which Firebase services do you need?**

You don't need every Firebase service. These three are enough for the initial project.

| Firebase service        | Purpose                         |
| ----------------------- | ------------------------------- |
| Firebase Authentication | User registration and login     |
| Cloud Firestore         | Store application data          |
| Firebase Storage        | Store product images (optional) |

**Example:** Firebase Authentication manages who can log in, while Firestore stores what products they can access.

# **3. Database design for ScanStock**

I suggest keeping the first version simple.

You can create these Firestore collections:

**Firestore Database**

**users**

User account information

```
users/
  userId/
    name
    email
    role
    createdAt
```

**products**

Product information

```
products/
  productId/
    name
    barcode
    category
    quantity
    price
    imageUrl
    createdAt
    updatedAt
```

**scanHistory**

Records of scanned barcodes

```
scanHistory/
  scanId/
    barcode
    productId
    scannedBy
    scannedAt
```

**stockMovements**

Stock additions and reductions

```
stockMovements/
  movementId/
    productId
    movementType
    quantity
    userId
    createdAt
```

These are collections containing documents. Unlike MySQL, Firestore is a NoSQL document database, so you don't need to create traditional relational tables.

### **How multiple users share the same inventory**

For a shared inventory application, I recommend one shared workspace:

```
workspaces/
  workspaceId/
    name
    createdAt

    members/
      userId/
        role
        joinedAt

    products/
      productId/
        name
        barcode
        quantity
        price
```

This structure is better than storing products separately under each user's account.

For example:

| User       | Role     | Permission              |
| ---------- | -------- | ----------------------- |
| Owner      | Admin    | Full access             |
| Employee 1 | Employee | Add and update products |
| Employee 2 | Employee | Scan and view products  |

You can enforce these permissions using Firebase Security Rules. Never rely only on hiding buttons in the mobile UI; database access must also be protected.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://firebase.google.com\&sz=32)

Firebase+1



# **4. How to implement it using React Native Expo**

Here is the development process I recommend.

## **Step 1 – Create an Expo project**

Install Node.js first, then run:

```
npx create-expo-app@latest ScanStock
cd ScanStock
npx expo start
```

You can test the application on your Android phone using Expo Go.

## **Step 2 – Install Firebase**

For a beginner-friendly Expo project, I recommend the **Firebase JavaScript SDK**.

Run:

```
npx expo install firebase
```

This SDK supports Firebase Authentication and Firestore and can be used with Expo Go. You don't need to configure custom native code for this approach.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation+1



## **Step 3 – Create your Firebase project**

[Get to know Firebase for web  |  Firebase Codelabs](https://images.openai.com/static-rsc-4/ILk_rLJsgM4Vp5z5j01q2KOiJhLvj1KSzRcdJq9Wk4JqLMRBCK8SLLFkWcBL4m8wtllrbmd4VRAUHQiWT-BGA5tK9vlITW5OIOziCmofxbQ7AB9Cq9uBOD8RN4BMse0FG1kEyIBFL_ytmXSCPehiaD0C0E_Tb2xSUPSS015JDIQ?purpose=inline)

[firebase.google.com](https://firebase.google.com/codelabs/firebase-get-to-know-web?utm_source=chatgpt.com)

1. Visit [Firebase Console](https://console.firebase.google.com/?utm_source=chatgpt.com).
2. Create a project called `ScanStock`.
3. Add a Web App to your Firebase project.
4. Copy the Firebase configuration.
5. Enable Email/Password authentication.
6. Create a Cloud Firestore database.

You don't need to create a separate web application. Registering a Firebase Web App simply gives the Expo application the configuration needed to connect to Firebase.

## **Step 4 – Organize your project**

I recommend this folder structure:

```
ScanStock/
│
├── app/
│   ├── (auth)/
│   │   ├── login.tsx
│   │   └── register.tsx
│   │
│   ├── (tabs)/
│   │   ├── index.tsx
│   │   ├── products.tsx
│   │   ├── scanner.tsx
│   │   └── profile.tsx
│   │
│   └── product/
│       └── [id].tsx
│
├── components/
│   ├── ProductCard.tsx
│   └── CustomButton.tsx
│
├── services/
│   ├── firebase.ts
│   ├── authService.ts
│   └── productService.ts
│
├── context/
│   └── AuthContext.tsx
│
└── types/
    └── Product.ts
```

This separates UI, business logic, database communication and global state.

## **Step 5 – Connect Firebase**

Create `services/firebase.ts`:

```

import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

```

Replace the example values with your Firebase project configuration.

For persistent login sessions in React Native, configure Firebase Auth with React Native-compatible persistence using AsyncStorage rather than relying on the default web persistence. The exact setup should be added before building the login flow.

## **Step 6 – Implement CRUD operations**

For example, create `services/productService.ts`.

**A. Add a product**

```

import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc
} from "firebase/firestore";

import { db } from "./firebase";

export async function addProduct(product: any) {
  return await addDoc(
    collection(db, "products"),
    {
      ...product,
      createdAt: new Date()
    }
  );
}

```

**B. Read products**

```

export async function getProducts() {
  const snapshot = await getDocs(
    collection(db, "products")
  );

  return snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

```

**C. Update a product**

```

export async function updateProduct(
  id: string,
  data: any
) {
  const productRef = doc(db, "products", id);

  await updateDoc(productRef, data);
}

```

**D. Delete a product**

```

export async function deleteProduct(id: string) {
  await deleteDoc(doc(db, "products", id));
}

```

These four functions demonstrate the basic Firestore CRUD operations. You would add input validation, error handling, security checks and appropriate TypeScript types before using them in the finished application.

# **5. Authentication implementation**

You need registration, login and logout.

Install AsyncStorage:

```
npx expo install @react-native-async-storage/async-storage
```

Then configure authentication persistence in `firebase.ts`:

```
import {
  initializeAuth,
  getReactNativePersistence
} from "firebase/auth";

import AsyncStorage from
  "@react-native-async-storage/async-storage";

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});
```

This allows the user to remain logged in after closing and reopening the app, until they log out or their session is invalidated.

You can implement:

| Function            | Firebase method                    |
| ------------------- | ---------------------------------- |
| Register            | `createUserWithEmailAndPassword()` |
| Login               | `signInWithEmailAndPassword()`     |
| Logout              | `signOut()`                        |
| Monitor login state | `onAuthStateChanged()`             |

# **6. How to make data update on multiple phones automatically**

Instead of using `getDocs()` every time, you can use Firestore's `onSnapshot()` listener.

Example:

```
import {
  collection,
  onSnapshot
} from "firebase/firestore";

import { db } from "./firebase";

export function listenProducts(callback: any) {

  return onSnapshot(
    collection(db, "products"),

    (snapshot) => {
      const products = snapshot.docs.map(item => ({
        id: item.id,
        ...item.data()
      }));

      callback(products);
    }
  );
}
```

When another employee adds or updates a product, Firestore sends the change to subscribed devices.

Remember to unsubscribe from the listener when the relevant screen or component is no longer active.

For stock quantities, use Firestore transactions or atomic field operations where appropriate. This helps prevent two employees updating the same stock quantity from accidentally overwriting each other's changes.

# **7. Important security considerations**

For your coursework, I recommend implementing three things:

1. Only authenticated users can access the application data.
2. Only authorized workspace members can access that workspace's products.
3. Only admin users can perform administrative operations.

Firebase Security Rules should enforce these permissions on the database, not just in the frontend.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://firebase.google.com\&sz=32)

Firebase+1



Also, don't enable unrestricted read/write access for your final submission.

# **8. Development roadmap**

I suggest developing ScanStock in this order:

1. **Project setup**

   Create Expo project, configure Firebase and organize folders.
2. **Authentication**

   Build registration, login, logout and protected navigation.
3. **Database and CRUD**

   Implement product creation, listing, editing and deletion.
4. **Barcode and QR scanner**

   Integrate camera scanning and retrieve products using scanned codes.
5. **Barcode and QR generator**

   Generate codes for products and display them.
6. **Multi-user functionality**

   Implement workspaces, employee roles and shared inventory.
7. **Final improvements**

   Add scan history, stock movement records, error handling and UI improvements.
8. **Testing and submission**

   Test on multiple phones, configure security rules, create an Android APK and publish your GitHub repository.

# **9. Final technology stack**

# **ScanStock – Technology Stack**

[🚀 Setting Up Your React Native Development Environment - DEV Community](https://images.openai.com/static-rsc-4/M5DvOiRYzrvFOweDsyI8p7IdwSTGMaLIUQbsdSG559BWTyINw4bHbLVat9nVB0q0F8RHj27kPIESgX9p72yuOIf_AjUW2tI7r6sF3tDFVDHfPt-RTGRdO-_eyMsn6qFUyZpttZ_6UWL4_xhoUvev7ku2dzBNtciVgE6LHP7c-7Y?purpose=inline)

**React Native Expo**

Cross-platform mobile development

[Portfolio](https://images.openai.com/static-rsc-4/vBHLfYRQR-V3ZNJUIFcZ4bMZ_rylIH3-WLJW27VpQ2510QfQtCa-9KxXWoN2Dqc1cc-6_jiuvhtmK8enCgBdGD0jUWQQt9yn-Qqk-Uy4LIvFtr0TCycSCY_3UEr2kdAc9rlB96aGfw-SicMeeFncdnrvRwNDCUFJUSlQL-nW1f8?purpose=inline)

**TypeScript**

Programming language

[Firebase color icon in PNG, SVG](https://images.openai.com/static-rsc-4/MScrU19a-6I0F9eIY3ff1kxhMI_Tqi3DFdtN_dAbwVeHoQxGal7bodxHIdsCFKPLrPuqNhWUkHnL_NqraUSAdx9qq4lENsG8hNPWK3Me1HkXeo6aVX32P5AsLsol0hpEoSNSwtNY5fgB411ph-L7PJWi6gdW5F-YADYNHO_aNZE?purpose=inline)

**Firebase Authentication**

User authentication

[100,000 Users on Firebase Firestore | by Anthony Dito | Medium](https://images.openai.com/static-rsc-4/q9fz3Fvlt1ujsKzCjLFKi1rhcwMR70nByJ1hzzu-NsOicovL0evBUJJtaYpkMOSZqMXeER0O44f_0dQIttUFVrsFPD7DdiO5nxAiwIxw6aw_lLZLMDyN8F5cY7RthhUwFUc1mPojg_HvHIodLiJtNbNPn8ZLz1QTH0tnu04tNGc?purpose=inline)

**Cloud Firestore**

Cloud database and synchronization

[State Management in React: An Introduction to Context API. - DEV Community](https://images.openai.com/static-rsc-4/ORAFmxeJlHMZh4fwmFJsC4FMJczPjjcvTd6ggcS6-rSavbvhOKZYvDwwEW0AsFtP6d3uTjkqFYXHbManv1Z8-E0RNjRRjDxrySYL6hrOoMqc36e40fO25U2vemWBRDnDWg-Ci9o9SAtujAclo_9D_W_2Cvc82legi0m1W7R2z4g?purpose=inline)

**React Context API**

Global state management

[Maximizing efficiency and productivity with Expo dev tools](https://images.openai.com/static-rsc-4/hp3rRo8ATYWvsjUs6cn95ixY-b5oM2scj_lE58mBKCeHu8Dcs9b6fcO7WDXBpoCdmUOcdaOcapgBvkWQLH2YNfa36C3DO6nHrV-VAqMokp3ccbrCu9gX54uoO01DSCp0F_lI2NCCmv0kvrOEjTdlhzKeaHz7QNUCM8g2JXHabIQ?purpose=inline)

**Expo Camera**

Barcode and QR scanning

**Useful official documentation:**

- [Expo – Using Firebase](https://docs.expo.dev/guides/using-firebase/?utm_source=chatgpt.com)
- [Expo – Database options](https://docs.expo.dev/develop/database/?utm_source=chatgpt.com)
- [Firebase – Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started?utm_source=chatgpt.com)

## **My suggestion before we start coding**

I recommend finalizing the application as **ScanStock – Smart Barcode & QR Inventory Management System**.

There is one important design decision left:

**1. Who will use ScanStock?**

Individual users – Each user manages their own products.

Business teams – Employees share one inventory.

Both – Personal and business workspaces.

**2. Which user roles do you want?**

Admin and Employee

Admin, Manager and Employee

All users have the same permissions

Confirm application design

This decision will determine how we design your database and authentication system.

# me -
For ScanStock, I choose: personal and user roles: admin. Design the complete Firestore database structure, user authentication and permissions for this application.

ScanStock – Complete Firestore Database & Authentication Design
Based on your decision, we will design ScanStock as a personal inventory management application.

Each registered user will have their own private inventory. Every user is an administrator of their own inventory, meaning they can add, view, edit and delete their own products.

There will be no employee or manager roles in the first version.
Finalized project concept
ScanStock
Personal Barcode & QR Inventory Manager








dribbble.com


- Platform: Android and iOS
- Framework: React Native Expo
- Language: TypeScript
- Authentication: Firebase Authentication
- Database: Cloud Firestore
- State management: React Context API
- Operation: Online
- Access: Multiple devices per user

1. How the application will work
Imagine three people register for ScanStock.
Three independent user accounts

User A
Admin
Own inventory


User B
Admin
Own inventory


User C
Admin
Own inventory




Private data separation
Inventory A

Products A

History A


Inventory B

Products B

History B


Inventory C

Products C

History C



Users cannot access another user's inventory.

A user can also log into their account from another phone and access the same inventory.

For example:
- User A logs in on Phone 1 and adds a product.
- User A logs in on Phone 2.
- Phone 2 retrieves the same product from Firestore.
This is possible because the data belongs to the user's Firebase account, not to a particular phone.

2. Complete Firestore database structure
I recommend using a user-based structure rather than a shared workspace structure.
Cloud Firestore

users
Collection

userId (Document ID = Firebase Auth UID)

name, email, role, photoURL, createdAt, updatedAt

products
Subcollection

productId

name, barcode, description, category, quantity, price, imageUrl, createdAt, updatedAt


scanHistory
Subcollection

scanId

barcode, productId, scanType, result, scannedAt


stockMovements
Subcollection

movementId

productId, movementType, quantity, previousQuantity, newQuantity, createdAt




Collection 1: users
Stores registered user information.
Field	Data type	Example
name	String	John
email	String	john@gmail.com
role	String	admin
photoURL	String / null	Profile image URL
createdAt	Timestamp	Registration date
updatedAt	Timestamp	Last profile update

Important: Use the Firebase Authentication UID as the Firestore user document ID. This makes it easy to identify the owner of each inventory.
Collection 2: products
This is the central data model of your application and the main CRUD entity.
Field	Data type	Example
name	String	Logitech Mouse
barcode	String	4891234567890
description	String	Wireless mouse
category	String	Accessories
quantity	Number	15
price	Number	3500
imageUrl	String / null	Image URL
createdAt	Timestamp	Creation date
updatedAt	Timestamp	Last update

Each product receives an automatically generated Firestore document ID.

You should also prevent duplicate barcodes within the same user's inventory. A Firestore query can check for duplicates before adding a product; for stronger concurrency protection, use a transaction with a dedicated barcode lookup document.
Collection 3: scanHistory
Stores scanning activities.
Field	Data type	Example
barcode	String	4891234567890
productId	String / null	Product document ID
scanType	String	barcode
result	String	found
scannedAt	Timestamp	Scan date

If a scanned product does not exist, save the result as not_found. This allows the user to add it as a new product.
Collection 4: stockMovements
Tracks changes to inventory quantities.
Field	Data type	Example
productId	String	Product document ID
movementType	String	stock_in
quantity	Number	10
previousQuantity	Number	5
newQuantity	Number	15
createdAt	Timestamp	Movement date

Possible movement types:
- stock_in – Adding stock.
- stock_out – Removing stock.
- adjustment – Correcting stock quantity.
I recommend keeping this collection because it makes your project more useful than a basic product list.
3. Authentication system design
We will use Firebase Authentication with Email and Password.
Registration workflow
1. User enters name, email and password.
2. Firebase Authentication creates the account.
3. Firebase returns a unique UID.
4. ScanStock creates a Firestore user document using that UID.
5. The user receives the admin role.
6. Application opens the dashboard.

Example:
Firebase Authentication
UID: XyZ123abc
Email: john@gmail.com
Password: (managed securely by Firebase)



Firestore user document
{
  "name": "John",
  "email": "john@gmail.com",
  "role": "admin",
  "createdAt": "Timestamp"
}



The password is never stored in your Firestore user document. Firebase Authentication handles password storage and authentication.
Login workflow
1. User enters email and password.
2. Firebase validates the credentials.
3. Firebase returns the authenticated user.
4. The application retrieves the user's profile.
5. The application opens their dashboard.
Logout workflow
1. User selects Logout.
2. Firebase signs out the user.
3. Authentication state changes.
4. Application redirects to the login screen.
Recommended authentication screens










Login screen











Registration screen


Also include:
- Forgot password.
- Password reset email.
- Account profile.
- Change display name.
- Delete account.

4. Firestore security rules and permissions
This is one of the most important parts of your project.

Your application must ensure that User A cannot access User B's products, even if User A manually changes a Firestore document path.

We can enforce this using the Firebase Authentication UID.
Permission design
Operation	Own account	Other users
View profile	Allowed	Denied
Update profile	Allowed	Denied
Add products	Allowed	Denied
View products	Allowed	Denied
Update products	Allowed	Denied
Delete products	Allowed	Denied
View scan history	Allowed	Denied

Complete starting Firestore Security Rules
Go to:

Firebase Console → Firestore Database → Rules.

Use the following rules as your initial implementation:

rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // Check whether the logged-in user owns this account
    function isOwner(userId) {
      return request.auth != null
          && request.auth.uid == userId;
    }

    // USER PROFILE
    match /users/{userId} {

      allow read: if isOwner(userId);

      allow create: if isOwner(userId)
          && request.resource.data.role == "admin"
          && request.resource.data.email == request.auth.token.email;

      allow update: if isOwner(userId)
          && request.resource.data.role == resource.data.role
          && request.resource.data.email == resource.data.email;

      allow delete: if false;

      // PRODUCTS
      match /products/{productId} {

        allow read, delete: if isOwner(userId);

        allow create: if isOwner(userId)
          && request.resource.data.name is string
          && request.resource.data.barcode is string
          && request.resource.data.quantity is int
          && request.resource.data.quantity >= 0
          && request.resource.data.price is number
          && request.resource.data.price >= 0;

        allow update: if isOwner(userId)
          && request.resource.data.name is string
          && request.resource.data.barcode is string
          && request.resource.data.quantity is int
          && request.resource.data.quantity >= 0
          && request.resource.data.price is number
          && request.resource.data.price >= 0
          && request.resource.data.createdAt
             == resource.data.createdAt;
      }

      // SCAN HISTORY
      match /scanHistory/{scanId} {

        allow read: if isOwner(userId);

        allow create: if isOwner(userId)
          && request.resource.data.barcode is string
          && request.resource.data.scanType is string;

        // Keep scan records immutable
        allow update, delete: if false;
      }

      // STOCK MOVEMENTS
      match /stockMovements/{movementId} {

        allow read: if isOwner(userId);

        allow create: if isOwner(userId)
          && request.resource.data.productId is string
          && request.resource.data.quantity is int
          && request.resource.data.quantity > 0;

        // Keep movement records immutable
        allow update, delete: if false;
      }
    }
  }
}



These rules are a starting point, not a complete production security audit. We should add stricter allowed-field checks, timestamp validation, and movement validation as the implementation develops. Also test them using the Firebase Emulator Suite before deployment.

The key protection is:
request.auth.uid == userId


This means the currently authenticated user's UID must match the UID in the requested Firestore path.

Firebase officially recommends this owner-based approach for applications where each user manages private data. 

Firebase+2

Important: The admin role here means the administrator of their own inventory. It does not mean a global administrator who can access everyone else's inventory.
5. How to connect products to the correct user
This is important when writing your React Native code.

Never use a common collection like:
collection(db, "products")


Instead, always access the products inside the currently logged-in user's document.

Example:
import { collection } from "firebase/firestore";
import { db, auth } from "./firebase";

export function getUserProductsCollection() {

  const user = auth.currentUser;

  if (!user) {
    throw new Error("User is not authenticated");
  }

  return collection(
    db,
    "users",
    user.uid,
    "products"
  );
}


Now, when User A logs in, the application accesses:
users/UserA_UID/products/


When User B logs in:
users/UserB_UID/products/


The same code works for every user.

You can use the same approach for scan history and stock movements.

6. Additional design decisions
I recommend the following rules for the application:
Feature	Recommended behaviour
Product ID	Automatically generated Firestore ID
Barcode	Unique within each user's inventory
QR code	Generated from product ID or product details
Product image	Firebase Storage URL
Scan history	Automatically saved
Stock movements	Recorded whenever stock changes
User role	Admin
Data access	Private to each account
Multiple devices	Supported through cloud synchronization

One important database improvement
For barcode uniqueness, we can add another subcollection:
users/
  userId/
    barcodeIndex/
      4891234567890/
        productId


When adding a product, use a Firestore transaction to check and create its barcode index atomically. This prevents two devices belonging to the same user from registering the same barcode simultaneously.

Also, when deleting a product, delete its barcode index and handle its stock movement history according to your chosen retention policy.
Firebase Storage
Product images should be stored in Firebase Storage, not directly inside Firestore documents.

Use paths like:
users/
  userId/
    products/
      productId/
        image.jpg


You should also apply Storage Security Rules that restrict access to the matching authenticated user.

7. Final application screen structure
Here is the screen structure I recommend for ScanStock.
ScanStock App Navigation
Authentication

Login / Register / Forgot Password


Main Dashboard

Total products / Total quantity / Recent scans

Products

View / Add / Edit / Delete


Scanner

Barcode / QR scanning


Code Generator

Generate / Share


History

Scans / Stock movements



Profile & Settings

Personal details / Password reset / Logout


8. Development order
I recommend we build the application in these stages:
Stage	Development task
1	Expo project and Firebase configuration
2	Registration and login
3	Firestore user profile
4	Product CRUD
5	Barcode and QR scanning
6	Barcode and QR generation
7	Scan history
8	Stock movement tracking
9	Dashboard and statistics
10	Security testing and APK build

Don't start with barcode scanning. First make sure authentication and database CRUD work correctly.
9. Official development resources
- Firebase Authentication
- Cloud Firestore
- Firebase Storage
- Expo Documentation
- Firebase Emulator Suite

10. Next step – Let's start building
Before writing code, I suggest confirming the final feature scope so we don't make the application unnecessarily complicated.
1. Which codes should ScanStock support?

Both Barcode and QR Code

Only Barcode

Only QR Code


2. Should users upload product images?

Yes – Camera or Gallery

No – Keep product information only


3. Which history features do you want?

Scan History and Stock Movement History

Only Scan History

Only Stock Movement History


4. Which platform will you develop and test first?

Android

iOS

Android and iOS

Finalize ScanStock requirements
My goal is to keep ScanStock manageable for your coursework while still making it professional enough to demonstrate confidently in your 40-mark viva.

# me -
Finalize ScanStock requirements: Codes: both. Product images: yes. History: both. Target platform: android. Prepare the complete project specification, Firestore schema and React Native Expo development setup.

# **ScanStock – Final Project Specification & Development Blueprint**



Project scope finalized

Android



We can now treat ScanStock as your AMD coursework project and use the following specification as the foundation for development.

The goal is to build a professional Android application using React Native Expo, TypeScript and Firebase, with barcode scanning, QR scanning, code generation, product management and inventory tracking.

Your original AMD assignment requires authentication, CRUD, state management, navigation, API/backend integration and at least one Android or iOS build. ScanStock will cover these requirements.&#x20;

AMD Coursework.pdf



# **1. Project overview**

[Stockey - Stock Management App Design by UIGO UI/UX on Dribbble](https://images.openai.com/static-rsc-4/RagAJq52gT7cUYVZTt8BFeOFjvdrqPQL8WAOrUCKy4cE1hGs9uJ2i_GRr4tVa5j21vV9IZDouauJ2AxkGMPAAZ9qDuw_tUdsm1x54YkUnglC985f3SQQHZ4_YcppLb-5fnEyKxe-qy6VY3YCPgjy4ir0PxXy7OQLeHyAHxPYYdQ?purpose=inline)

[dribbble.com](https://dribbble.com/shots/14782920-Stockey-Stock-Management-App-Design?utm_source=chatgpt.com)

# **ScanStock**

**Smart Barcode & QR Inventory Management Application**

ScanStock is a cross-platform-ready mobile inventory management application designed to help individual users organize, identify and track their products using barcode and QR code technology.

Although the first target is Android, the application will use React Native Expo, making future iOS support possible.

### **Project objectives**

1. Provide secure user registration and authentication.
2. Allow users to manage their personal product inventory.
3. Scan existing product barcodes and QR codes using the phone camera.
4. Generate barcodes and QR codes for registered products.
5. Store product images using the phone camera or gallery.
6. Maintain scanning and stock movement histories.
7. Synchronize data across multiple devices belonging to the same user.
8. Provide an informative dashboard with inventory statistics.

### **Target users**

Individual users who want to manage their own inventory, such as:

- Small shop owners.
- Personal product collectors.
- Computer and electronic equipment owners.
- Small business inventory managers.

### **Scope limitations**

To keep development manageable:

- No employee management.
- No shared business workspaces.
- No sales and purchase accounting system.
- No payment gateway.
- No supplier management.
- No advanced offline synchronization in the initial version.
- No subscription or payment features.

Each account owns its own private inventory.

# **2. Final feature specification**

## **Module A – Authentication**

| Feature             | Description                                      |
| ------------------- | ------------------------------------------------ |
| Registration        | Create an account using name, email and password |
| Login               | Authenticate using email and password            |
| Logout              | Securely sign out                                |
| Forgot password     | Send password reset email                        |
| User profile        | View and edit personal information               |
| Session persistence | Maintain login between app launches              |

Authentication technology: Firebase Authentication.

## **Module B – Dashboard**

[Flutter AI App Builder — iOS & Android | Primio](https://images.openai.com/static-rsc-4/cl3AKrr3twxK7H0hvd56GC_9ZocEdtg_nJLWDRWmeERAfVi36Alrf78DfRRLEdFCDmSoW40boOEjDqE2014A0agDMpNymkgpjPa5UYIX6JQbcQRHRccHk643ZhRmDtCwCTRCuGGqTNxQQ1uz7TGozSqH3mycL0eaWuU-c6OOlyI?purpose=inline)

Dashboard information:

- Total number of products.
- Total stock quantity.
- Total inventory value.
- Low-stock products.
- Recently added products.
- Recent scanning activity.

Example calculation:

\\[ \text{Inventory Value} = \sum(\text{Product Quantity}\times\text{Unit Price}) \\]

## **Module C – Product management (CRUD)**

Core coursework requirement

[Kanakku - Invoice and Billing Management React Native Mobile App Template by dreamstechnologies](https://images.openai.com/static-rsc-4/XjoTNZwGIXWNIyRFgmWIyZFqDhJrBsi1ENPRZuDklSo4azOjiL3dy_LnHhNmvBlXCZ77dQq6XNu3y0UU34z5vXteIeAsKGgFMzf9HVC1WdLQQfdsKI01S41KAFUREXUq_fs0dgX87zzcwXYJBMNZqSjgjm-34MJ8zj-tIqsAGho?purpose=inline)

| Operation | Functionality                 |
| --------- | ----------------------------- |
| Create    | Add new products              |
| Read      | View all products and details |
| Update    | Edit product information      |
| Delete    | Remove products               |

Product information:

- Product ID.
- Product name.
- Barcode.
- Description.
- Category.
- Quantity.
- Unit price.
- Low-stock threshold.
- Product image.
- Created date.
- Updated date.

Additional features:

- Search by product name.
- Search by barcode.
- Filter by category.
- Sort by name, price or quantity.
- Low-stock indicator.

## **Module D – Barcode and QR scanner**

[Lifesum – Une alimentation saine, plus simple](https://images.openai.com/static-rsc-4/_77itRg4ck_xUWIdSqgxJIWcuPXBHcTRM0JkLtviS2gAj05WDfswzEXOcwDt20w2jwaMk30uGHk5fO0eJVd0azgbv4Q_F1VerWA-mSsToqU5sWf0c5DcnvrOXxL16kp9eCgqTxEVY-ily2YAxLczNzhnK85E8zjwhFkseVoWH_E?purpose=inline)

Supported scanning formats:

| Code type | Example                               |
| --------- | ------------------------------------- |
| EAN-13    | Retail product barcode                |
| EAN-8     | Small retail barcode                  |
| UPC-A     | Retail product barcode                |
| Code 128  | Inventory identification              |
| Code 39   | Equipment identification              |
| QR Code   | Product information or ScanStock link |

Scanning workflow:

1. User opens the scanner.
2. Camera permission is requested.
3. Camera preview opens.
4. User scans a barcode or QR code.
5. Application extracts the code.
6. Firestore is searched within the current user's inventory.
7. If found, display product details.
8. If not found, offer to add a new product.

Important: Barcode scanning identifies the encoded number or text. It does not automatically retrieve product information from a global product database. ScanStock will use its own Firestore inventory.

## **Module E – Barcode and QR generator**

[Inventory Easy - Stock Tracker by B TO J PTY LTD](https://images.openai.com/static-rsc-4/bV1Q7HFn0TLiEhm9FuM9NeMyuMC9Bk1k31SDUNF1zZDIaXmmjCfF49uM1Ym9jhNVfAy2NamsL3fIE8qgVGC6jZmtRAsal0wIyTBxj-4Ft2f8M9FK80zSXXdK-Dn1gl9ebuJy-RsKaOh-E32CbvPwXM2AUDffxLZIbHiffwgCum4?purpose=inline)

Users can:

- Generate QR codes for products.
- Generate Code 128 barcodes.
- Generate EAN-13 barcodes when the number satisfies the required format and check digit.
- Preview generated codes.
- Save codes as images.
- Share generated codes.

For QR codes, store a ScanStock product reference rather than unnecessarily encoding all product details. The app can then retrieve the latest information from Firestore.

## **Module F – Product images**

[Shopmatic - Online Ecommerce Solutions APK for Android - Download](https://images.openai.com/static-rsc-4/uSOmzK_XoPlu9jES_Xu9hTtxywIQr5bZUth3C0pd2AJ_30x9Y-a2FZkcZhHXktFCRjprHfjz7ejHS5zDabjV2VE_Ndpi46wtLxKH-T9CtjKXjuxUfcR5UpCX_qf0pZmesTJjyL2WZBHaT5dIC2GNLeleC8z3A3Kkj4qaKWqDeow?purpose=inline)

- Capture images using the camera.
- Select images from the gallery.
- Preview before saving.
- Upload images to Firebase Storage.
- Update or remove product images.

## **Module G – Scan history**

[ScanTrack: Scan. Sync. Simplify. | Barcode Scanner to Google Sheets](https://images.openai.com/static-rsc-4/NaBE5UZcmmb1sDBe0xIY98SytnBaivCy3VdHoGCwQzq8coHE7-XPxKCs62-pETKy5KQr7AuC_YEdM2TteohKcBt_6lwIAme_SihmUGZIs-75GDM9NjpRMSpLpUECpigmvl3UzxZB16DAplBmBnY5fdCuS2ouSKqfwvfdDkYDXUA?purpose=inline)

Record:

- Scanned barcode or QR content.
- Scan type.
- Product reference, if found.
- Scan result.
- Date and time.

Users can view and search their previous scans.

## **Module H – Stock movement history**

[Inventory Management - BoxHero by BGPworks](https://images.openai.com/static-rsc-4/byYYpQPtn79ab6njGC33PVmk_iuGh9W4Rf3j6mb-3X7IObWgNGqshf0LNXgASRiXM9EPsR6zJXltwK_l52b_G71XYnExtRSoZ2tjlGOladUd-sgcuKJkCHKuZfg5xgCskoM0Cqswotm5VViAqtEvkxCRIwurmK8sOnuWpyXuF34?purpose=inline)

Record every stock adjustment:

- Stock In.
- Stock Out.
- Adjustment.
- Previous quantity.
- New quantity.
- Quantity changed.
- Date and time.

This helps users understand how product quantities have changed.

# **3. Complete Firestore database schema**

This is the database structure I recommend implementing.

## **3.1 Database hierarchy**

```

Firestore Database
│
└── users (Collection)
    │
    └── {userId} (Document)
        │
        ├── name
        ├── email
        ├── role
        ├── photoURL
        ├── createdAt
        ├── updatedAt
        │
        ├── products (Subcollection)
        │   └── {productId}
        │       ├── name
        │       ├── barcode
        │       ├── barcodeType
        │       ├── description
        │       ├── category
        │       ├── quantity
        │       ├── price
        │       ├── lowStockThreshold
        │       ├── imageUrl
        │       ├── createdAt
        │       └── updatedAt
        │
        ├── scanHistory (Subcollection)
        │   └── {scanId}
        │       ├── scannedValue
        │       ├── scanType
        │       ├── productId
        │       ├── result
        │       └── scannedAt
        │
        ├── stockMovements (Subcollection)
        │   └── {movementId}
        │       ├── productId
        │       ├── movementType
        │       ├── quantity
        │       ├── previousQuantity
        │       ├── newQuantity
        │       ├── note
        │       └── createdAt
        │
        └── barcodeIndex (Subcollection)
            └── {barcodeKey}
                ├── productId
                └── createdAt

```

The `barcodeIndex` collection helps prevent duplicate barcodes within one user's inventory.

## **3.2 Product document – TypeScript model**

Create `types/Product.ts`.

```

import { Timestamp } from "firebase/firestore";

export interface Product {
  id: string;

  name: string;
  barcode: string;
  barcodeType: string;

  description: string;
  category: string;

  quantity: number;
  price: number;
  lowStockThreshold: number;

  imageUrl: string | null;

  createdAt: Timestamp;
  updatedAt: Timestamp;
}

```

## **3.3 Scan history model**

Create `types/ScanHistory.ts`.

```

import { Timestamp } from "firebase/firestore";

export interface ScanHistory {
  id: string;

  scannedValue: string;
  scanType: "qr" | "barcode";

  productId: string | null;

  result: "found" | "not_found";

  scannedAt: Timestamp;
}

```

## **3.4 Stock movement model**

Create `types/StockMovement.ts`.

```

import { Timestamp } from "firebase/firestore";

export interface StockMovement {
  id: string;

  productId: string;

  movementType:
    | "stock_in"
    | "stock_out"
    | "adjustment";

  quantity: number;
  previousQuantity: number;
  newQuantity: number;

  note: string;

  createdAt: Timestamp;
}

```

## **3.5 Important database rules**

I recommend these rules:

- Product IDs: Firestore auto-generated document IDs.
- Barcode values: Store as strings, not numbers, to preserve leading zeros.
- Product prices: Store as numeric values in LKR.
- Product quantities: Store as non-negative integers.
- Dates: Use Firestore server timestamps.
- Product images: Store URLs, not image files, in Firestore.
- History: Keep records even when a product is deleted; use a null or retained product reference where appropriate.

For the initial implementation, use one product document per product. Avoid storing entire product lists in one document.

## **3.6 Example product document**

```

{
  "name": "Logitech Wireless Mouse",
  "barcode": "4891234567890",
  "barcodeType": "ean13",
  "description": "Wireless optical mouse",
  "category": "Accessories",
  "quantity": 15,
  "price": 3500,
  "lowStockThreshold": 5,
  "imageUrl": "https://example.com/mouse.jpg",
  "createdAt": "Firestore Timestamp",
  "updatedAt": "Firestore Timestamp"
}

```

Illustrative data only. Actual timestamps and image URLs will be generated by the application.

# **4. Security and authentication architecture**

## **4.1 User registration**

**Register Screen**

Name + Email + Password

**Firebase Authentication**

Creates account and returns UID

**Create Firestore User Document**

users/{uid}

**Dashboard**

## **4.2 Important security decision**

Because every user is an admin of their own account, you don't need complicated role management.

The real permission check is:

```
request.auth.uid == userId
```

This prevents one account from accessing another account's data.

For the final application, we should also:

- Prevent users from changing their own role.
- Validate product fields.
- Restrict image uploads to the user's own folder.
- Validate image file types and file sizes.
- Prevent unauthorized reads and writes.
- Use Firebase Emulator Suite to test the rules.

Official guide: [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/rules-conditions?utm_source=chatgpt.com).

# **5. React Native Expo development setup**

Now let's prepare your development environment.

## **5.1 Required software**

[Dasturlash Node.js kursi «Najot Ta'lim»](https://images.openai.com/static-rsc-4/ZSU2HmoZFSUhoRc4xBN3T1KtOWaF4qnInzSk_UItDnz8fTeO01K68bdougQy5uZ5LcL2D6tnTAIYfVo0oKR_kC1VByiJEpQyF3syxXigrdQ7Q0HlGgb795OCdbXmRRIoH--WQYA-lUI2icOUTRusf1RyHkTAeDi5kCY23yYNlE8?purpose=inline)

**Node.js LTS**

JavaScript runtime and npm

[Download Node.js](https://nodejs.org/?utm_source=chatgpt.com)

[precis0x (@precisox) on X](https://images.openai.com/static-rsc-4/6UGebdew9WxthPsgkQBRJ_JmTfWW_y7agnczvltWrIQT3Fya6scbDbI6iPx5bLk5AYaAZn6vZ0m2arJ8MWgkkjeh-UTDFj7T_xmY-oHzvDmme3uha0Wp-xi3VPGSmRx9jEKG5QFBxu5oc1sgdei7nH2rGCbyU3I1ifuv0lVXmu0?purpose=inline)

**Visual Studio Code**

Recommended code editor

[Download VS Code](https://code.visualstudio.com/?utm_source=chatgpt.com)

[Yashwant | Portfolio](https://images.openai.com/static-rsc-4/W4lS-gFnZroBv7dpYKUmkpy4zwgEpLImTsz_2SyTxSXJmMn23bdxymWfButxV42Kb5ATCNz6VVzys32sOY0copVIvFeBVmJcdyxbVS_zt2nidojBoxd3DP9nhhJvXgVMnh-37G_dLeyOOtAtJBm5PuEpDogy_-w1_-llY4BrC2w?purpose=inline)

**Android Studio**

Android emulator and SDK tools

[Download Android Studio](https://developer.android.com/studio?utm_source=chatgpt.com)

[Firebase color icon in PNG, SVG](https://images.openai.com/static-rsc-4/MScrU19a-6I0F9eIY3ff1kxhMI_Tqi3DFdtN_dAbwVeHoQxGal7bodxHIdsCFKPLrPuqNhWUkHnL_NqraUSAdx9qq4lENsG8hNPWK3Me1HkXeo6aVX32P5AsLsol0hpEoSNSwtNY5fgB411ph-L7PJWi6gdW5F-YADYNHO_aNZE?purpose=inline)

**Firebase Console**

Authentication, Firestore and Storage

[Open Firebase Console](https://console.firebase.google.com/?utm_source=chatgpt.com)

You can use a physical Android phone with Expo Go for early development. A development build or APK will be used for the final submission.

## **5.2 Create your Expo project**

Open your terminal or VS Code terminal.

Run:

```
npx create-expo-app@latest ScanStock
```

Then:

```
cd ScanStock
```

Start the application:

```
npx expo start
```

This creates a TypeScript-ready Expo application.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation+1



## **5.3 Install required packages**

Run these commands inside your project.

**Firebase and authentication**

```
npx expo install firebase
npx expo install @react-native-async-storage/async-storage
```

**Camera and image management**

```
npx expo install expo-camera
npx expo install expo-image-picker
```

**QR code and barcode generation**

```
npx expo install react-native-svg
npm install react-native-qrcode-svg
```

For barcode generation, we can use the community package `expo-barcode-generator`, which uses JsBarcode and React Native SVG. We'll verify compatibility with the selected Expo SDK before integrating it.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub



**Navigation and icons**

```
npx expo install expo-router
npx expo install @expo/vector-icons
```

The default Expo template already includes Expo Router, so don't install it again if it is already in your dependencies.

**Other utilities**

```
npx expo install expo-file-system
npx expo install expo-sharing
```

These will help with saving and sharing generated code images.

For Firebase Storage image uploads, follow the Expo Firebase Storage integration example: [Expo Firebase Storage example](https://github.com/expo/examples/tree/master/with-firebase-storage-upload?utm_source=chatgpt.com).

Official Expo documentation recommends the Firebase JavaScript SDK for a straightforward Expo Go workflow.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation+2



# **6. Project folder structure**

I recommend the following structure. It separates the screens, database operations and reusable components.

```

ScanStock/
│
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   │
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   └── forgot-password.tsx
│   │
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── products.tsx
│   │   ├── scanner.tsx
│   │   ├── generator.tsx
│   │   └── history.tsx
│   │
│   ├── products/
│   │   ├── add.tsx
│   │   ├── [id].tsx
│   │   └── edit/
│   │       └── [id].tsx
│   │
│   ├── stock/
│   │   └── movements.tsx
│   │
│   └── profile/
│       └── index.tsx
│
├── components/
│   ├── ProductCard.tsx
│   ├── SearchBar.tsx
│   ├── CustomButton.tsx
│   ├── EmptyState.tsx
│   └── LoadingIndicator.tsx
│
├── context/
│   ├── AuthContext.tsx
│   └── ProductContext.tsx
│
├── services/
│   ├── firebase.ts
│   ├── authService.ts
│   ├── productService.ts
│   ├── scannerService.ts
│   ├── historyService.ts
│   ├── stockService.ts
│   └── storageService.ts
│
├── hooks/
│   ├── useAuth.ts
│   └── useProducts.ts
│
├── types/
│   ├── Product.ts
│   ├── User.ts
│   ├── ScanHistory.ts
│   └── StockMovement.ts
│
├── constants/
│   └── Colors.ts
│
├── assets/
│   ├── images/
│   └── icons/
│
├── app.json
├── package.json
└── tsconfig.json

```

This structure uses Expo Router for navigation and Context API for global state.

# **7. Firebase configuration and initial code**

Let's prepare the most important initial files.

## **7.1 Create Firebase project**

Go to [Firebase Console](https://console.firebase.google.com/?utm_source=chatgpt.com).

1. Create a project named `ScanStock`.
2. Add a Web App named `ScanStock-Mobile`.
3. Copy the Firebase configuration.
4. Enable Email/Password under Authentication → Sign-in method.
5. Create a Cloud Firestore database.
6. Enable Firebase Storage.

You are registering a Web App inside Firebase only to obtain the configuration for the Firebase JavaScript SDK. Your actual application remains an Android mobile app.

## **7.2 Configure Firebase**

Create `services/firebase.ts`.

```

import { initializeApp, getApps, getApp } from "firebase/app";

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence
} from "firebase/auth";

import AsyncStorage from
  "@react-native-async-storage/async-storage";

import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

export const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = (() => {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage)
    });
  } catch {
    return getAuth(app);
  }
})();

export const db = getFirestore(app);

export const storage = getStorage(app);

```

This configuration uses AsyncStorage to persist the Firebase login session. The Firebase SDK version should be 12 or later for current Expo SDK compatibility.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation+1



For a production submission, keep configuration in environment variables and never put private service-account credentials in the mobile application.

## **7.3 Firebase Authentication service**

Create `services/authService.ts`.

```

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth";

import {
  doc,
  setDoc,
  serverTimestamp
} from "firebase/firestore";

import { auth, db } from "./firebase";

export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const result = await createUserWithEmailAndPassword(
    auth,
    email,
    password
  );

  await updateProfile(result.user, {
    displayName: name
  });

  await setDoc(doc(db, "users", result.user.uid), {
    name,
    email: result.user.email,
    role: "admin",
    photoURL: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });

  return result.user;
}

export async function loginUser(
  email: string,
  password: string
) {
  return await signInWithEmailAndPassword(
    auth,
    email,
    password
  );
}

export async function logoutUser() {
  await signOut(auth);
}

```

Add proper error handling and account cleanup if profile creation fails after Firebase Authentication creates the account.

## **7.4 Product service design**

Your product service should provide these functions:

```

export interface ProductService {
  addProduct(data: Product): Promise<string>;

  getProducts(): Promise<Product[]>;

  getProductById(id: string): Promise<Product | null>;

  updateProduct(
    id: string,
    data: Partial<Product>
  ): Promise<void>;

  deleteProduct(id: string): Promise<void>;

  findByBarcode(
    barcode: string
  ): Promise<Product | null>;
}

```

This is an interface showing the service contract. The actual Firestore functions will be implemented in `services/productService.ts`.

# **8. Barcode and QR scanning implementation**

For scanning, we will use Expo Camera's `CameraView`.

The official Expo Camera library supports barcode detection directly through its `onBarcodeScanned` callback.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation



Example scanner screen:

```

import { useState } from "react";

import {
  CameraView,
  useCameraPermissions
} from "expo-camera";

import {
  View,
  Text,
  Button
} from "react-native";

export default function ScannerScreen() {

  const [permission, requestPermission] =
    useCameraPermissions();

  const [scanned, setScanned] = useState(false);

  const handleScan = ({ data, type }: {
    data: string;
    type: string;
  }) => {
    if (scanned) return;

    setScanned(true);

    console.log("Scanned value:", data);
    console.log("Code type:", type);

    // Next:
    // 1. Search barcodeIndex in Firestore
    // 2. Retrieve product
    // 3. Save scan history
    // 4. Navigate to product details
  };

  if (!permission?.granted) {
    return (
      <View>
        <Text>Camera permission is required.</Text>
        <Button
          title="Allow Camera"
          onPress={requestPermission}
        />
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>

      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: [
            "qr",
            "ean13",
            "ean8",
            "upc_a",
            "code128",
            "code39"
          ]
        }}
        onBarcodeScanned={
          scanned ? undefined : handleScan
        }
      />

      {scanned && (
        <Button
          title="Scan Again"
          onPress={() => setScanned(false)}
        />
      )}

    </View>
  );
}

```

This is a scanner starting point. The Firestore lookup and scan-history saving still need to be connected.

# **9. Firestore security rules for the final schema**

Use the following as the initial rules for the nested collections. These rules enforce user ownership and basic data validation.

```

rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    function isOwner(uid) {
      return request.auth != null
        && request.auth.uid == uid;
    }

    match /users/{uid} {

      allow read: if isOwner(uid);

      allow create: if isOwner(uid)
        && request.resource.data.role == "admin";

      allow update: if isOwner(uid)
        && request.resource.data.role
          == resource.data.role
        && request.resource.data.email
          == resource.data.email;

      allow delete: if false;

      match /products/{productId} {

        allow read, delete: if isOwner(uid);

        allow create, update: if isOwner(uid)
          && request.resource.data.name is string
          && request.resource.data.barcode is string
          && request.resource.data.quantity is int
          && request.resource.data.quantity >= 0
          && request.resource.data.price is number
          && request.resource.data.price >= 0;
      }

      match /scanHistory/{scanId} {

        allow read: if isOwner(uid);

        allow create: if isOwner(uid)
          && request.resource.data.scannedValue is string;

        allow update, delete: if false;
      }

      match /stockMovements/{movementId} {

        allow read: if isOwner(uid);

        allow create: if isOwner(uid)
          && request.resource.data.productId is string
          && request.resource.data.quantity is int
          && request.resource.data.quantity > 0;

        allow update, delete: if false;
      }

      match /barcodeIndex/{barcodeKey} {

        allow read, write: if isOwner(uid);
      }
    }
  }
}

```

These are baseline rules; add allowed-field validation, barcode-index consistency and stronger stock-movement validation before production. Test with the Firebase Emulator Suite.

**Important:** Firebase rules do not automatically cascade-delete subcollections. Account deletion and product deletion need explicit cleanup workflows.

For stock integrity, update the product quantity and create its movement record in the same Firestore transaction or atomic batch. Never allow a client to directly change quantities without recording the corresponding movement.

## **9.1 Firebase Storage security**

Store product images under:

```
users/{userId}/products/{productId}/image.jpg
```

Initial Storage rules:

```

rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {

    match /users/{userId}/products/{productId}/{fileName} {

      allow read: if request.auth != null
        && request.auth.uid == userId;

      allow write: if request.auth != null
        && request.auth.uid == userId
        && request.resource.size < 5 * 1024 * 1024
        && request.resource.contentType.matches(
          'image/.*'
        );
    }
  }
}

```

This allows authenticated users to access their own product images and limits uploads to images under 5 MB. For deletion, use a separate cleanup process because a delete request has no `request.resource`.

# **10. Android configuration and APK generation**

Create or update your `app.json`.

```

{
  "expo": {
    "name": "ScanStock",
    "slug": "scanstock",
    "version": "1.0.0",
    "orientation": "portrait",
    "userInterfaceStyle": "light",
    "android": {
      "package": "com.scanstock.app"
    },
    "plugins": [
      [
        "expo-camera",
        {
          "cameraPermission": "ScanStock needs camera access to scan barcodes and QR codes.",
          "recordAudioAndroid": false
        }
      ]
    ]
  }
}

```

For the final Android APK, use Expo Application Services (EAS).

Install and configure:

```
npm install -g eas-cli

eas login

eas build:configure
```

Create an `eas.json` file:

```

{
  "build": {
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}

```

Generate your coursework APK:

```
eas build --platform android --profile preview
```

EAS will generate a downloadable APK after the cloud build completes.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation



# **11. Development milestones**

I recommend completing the project in eight stages rather than trying to implement everything at once.

## **ScanStock development plan**

Suggested task checklist

**Overall progress**

# **0/30**

**Stage 1 – Project setup**

Create Expo TypeScript project

Configure Firebase

Configure Expo Router

Create folder structure

**Stage 2 – Authentication**

Registration screen

Login screen

Forgot password

Auth Context and protected navigation

**Stage 3 – Product management**

Firestore product CRUD

Product listing and search

Product details and editing

Product image upload

**Stage 4 – Scanner**

Camera permission and preview

Barcode scanning

QR scanning

Firestore product lookup

**Stage 5 – Code generator**

QR code generation

Barcode generation

Save and share generated codes

**Stage 6 – History**

Scan history

Stock movement records

Stock adjustment transactions

**Stage 7 – Dashboard**

Inventory statistics

Low-stock products

Recent activity

UI polishing

**Stage 8 – Final submission**

Firebase security testing

Multiple-device testing

Generate APK

GitHub README and documentation

Reset checklist

# **12. Testing plan**

Before submission, test these scenarios:

| Test                          | Expected result                             |
| ----------------------------- | ------------------------------------------- |
| Register new user             | Account created                             |
| Login with valid credentials  | Dashboard opens                             |
| Login with wrong password     | Error displayed                             |
| Add product                   | Product saved                               |
| Edit product                  | Changes persisted                           |
| Delete product                | Product removed                             |
| Scan existing barcode         | Correct product found                       |
| Scan unknown barcode          | Add-product option displayed                |
| Scan QR code                  | Correct product lookup                      |
| Generate barcode              | Valid code displayed                        |
| Generate QR                   | Valid QR displayed                          |
| Upload product image          | Image appears in product details            |
| Stock In                      | Quantity increases and movement is recorded |
| Stock Out                     | Quantity decreases and movement is recorded |
| Login on second phone         | Same inventory appears                      |
| Access another user's product | Access denied                               |

For the multi-device test, use two Android phones with the same account. Also test two different accounts to verify that their data stays private.

# **13. Coursework submission plan**

Your assignment specifically requires a public GitHub repository, README, Git commit history and a working build.

Your final repository should contain:

```
ScanStock/
│
├── app/
├── components/
├── context/
├── services/
├── types/
├── assets/
├── README.md
├── app.json
├── package.json
└── eas.json
```

Your README should include:

1. Project introduction.
2. Main features.
3. Technologies used.
4. Application screenshots.
5. Installation instructions.
6. Firebase configuration instructions.
7. How to run the application.
8. APK download link.

Never upload Firebase service-account keys or other private credentials to GitHub.

For a good Git history, make meaningful commits such as:

```
Initial Expo project setup
Configure Firebase authentication
Implement registration and login
Implement Firestore product CRUD
Add barcode and QR scanner
Add QR and barcode generator
Implement product image upload
Add scan history
Implement stock movements
Complete dashboard
Prepare Android APK
```

# **14. Final project summary**

# **ScanStock**

Advanced Mobile Developer – Final Coursework

[Inventory & Sales Tracking Mobile App UI by sk mahmud on Dribbble](https://images.openai.com/static-rsc-4/D0y7HVHfCrR-kYY5vLtM6WGhAlyN4_uXagKJ9RaKSMVlpq3PBwCDwLb19XWkkDfNg-4h-_9hTuykYqtHBvBzKlxBNuNJfc0eB-hhPmpmEmDEcup8TAkf3cYvb1le3twL9qEqmEukLb6YNxuO2z0oMnVBnl5bWGbgKd5f_D9zRmM?purpose=inline)

[dribbble.com](https://dribbble.com/shots/26437151-Inventory-Sales-Tracking-Mobile-App-UI?utm_source=chatgpt.com)

| Item             | Final decision               |
| ---------------- | ---------------------------- |
| Project name     | ScanStock                    |
| Framework        | React Native Expo            |
| Language         | TypeScript                   |
| Target platform  | Android                      |
| Authentication   | Firebase Auth                |
| Database         | Cloud Firestore              |
| Image storage    | Firebase Storage             |
| State management | Context API                  |
| Navigation       | Expo Router                  |
| Scanner          | Expo Camera                  |
| Code generation  | QR and barcode libraries     |
| Users            | Personal accounts            |
| Permissions      | Each user is their own admin |
| Data access      | Online, multiple devices     |
| Main CRUD entity | Product                      |

## **15. Let's begin actual development**

My recommendation is to start with **Stage 1: Project Setup and Firebase Configuration**.

We should build the application step by step, testing each module before moving to the next. This will also make it much easier to explain your architecture during the viva.

One thing I need to know before we begin:

**Which development environment will you use?**

**1. Code editor**

Visual Studio Code

IntelliJ IDEA

Other

**2. Android testing**

My physical Android phone

Android Studio Emulator

Both phone and emulator

Start Stage 1

We'll build a working application, not just a coursework prototype.

# me -
i need fast and reable scanner.

when scan barcode?qr it may tack while.

specialy barcode.&#x20;

- can do somthing like, instead of get one 4to to scan. get frames for scan and scan. scan less than 0.5 secong whould be game wining.

can i implement that kind a tecnique


**Yes! You can implement this, and I strongly recommend it for ScanStock.** In fact, what you're describing is much closer to how professional industrial barcode scanners work.

Instead of taking a photo every time someone scans a product, ScanStock can continuously analyze the live camera feed and detect barcodes or QR codes automatically.

Your target of **less than 0.5 seconds (500 ms)** is a reasonable performance goal under good scanning conditions, although it cannot be guaranteed for every barcode, camera or lighting condition.

# **1. The technique you are describing**

The technique is called **real-time video frame processing**.

A camera continuously produces frames (individual images). Instead of waiting for a user to capture a photo, the application processes incoming frames and searches for barcode patterns.

## **Traditional scanning vs ScanStock Fast Scan**

[Cara Scan Barcode di HP: Panduan Lengkap untuk Android dan iPhone - KapanLagi.com](https://images.openai.com/static-rsc-4/rr0hN2olsFHQTTrSqNbz_8a3HjThjbly2GvzXF8DzP8pBrzA40907g7E0EZubC77pI-FU5pwthHHihWMumikDHjNECyyje_WtVKCeRFqGfzxmUdRCiozj70Wo9Q1PzMgA3Klq2ZSI3Yz8qfj49TUO4YRdWS2dpJs4gLieUtlh_w?purpose=inline)

**Traditional**

Capture photo → Process image → Decode barcode

[Barcode scanner, reader app for smartphone. Identification tracking code. Serial number, product ID with digital information. Store, supermarket scan labels, price tag. Vector illustration.](https://images.openai.com/static-rsc-4/KP6NIUr_RslAUewP9F4LUh3TT802aRq8kQ0bYb-aCDznDg92C2pEwgbKlJjFcOLI6PmpW645vHzYbL1DdD3H1-QKnpFmJLoQ1k31QTzlJkIL-zDRmlgZDoxe21VMEmhg_0y3KUZIcY5ZErV0v6JMBBqZaqK40TNLDUVjNe_TwDhCGPMiDlZuz2Z8lwUcEVag?purpose=inline)

**Fast Scan**

Live camera → Continuous detection → Decode immediately

Recommended for ScanStock

No capture button is required. The user simply points the phone at a barcode.

## **How it works**

Imagine your camera is running at 30 FPS (frames per second).

That means:

- Frame 1: Analyze barcode.
- Frame 2: Analyze barcode.
- Frame 3: Analyze barcode.
- Frame 4: Detect barcode.
- Frame 5: Confirm result.

At 30 FPS, each frame arrives approximately every 33 milliseconds.

\\[ \text{Frame interval}=\frac{1000}{30}=33.3\text{ ms} \\]

The application doesn't need to wait for a photograph. It can detect the barcode in one of the incoming frames.

# **2. Best technology for ScanStock**

There are two implementation approaches.

| Feature                   | Expo Camera                    | VisionCamera + ML Kit |
| ------------------------- | ------------------------------ | --------------------- |
| Continuous scanning       | Yes                            | Yes                   |
| Barcode scanning          | Yes                            | Yes                   |
| QR scanning               | Yes                            | Yes                   |
| Access individual frames  | No public frame-processing API | Yes                   |
| Custom frame processing   | Limited                        | Yes                   |
| Scan region optimization  | Limited                        | Yes                   |
| Native processing         | Yes                            | Yes                   |
| Complexity                | Low                            | Higher                |
| Custom performance tuning | Limited                        | Excellent             |

Expo Camera already provides continuous barcode detection through `onBarcodeScanned`; it does not require capturing a photo.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation



However, if you want direct access to camera frames and control over which frames are processed, I recommend:

My recommendation for advanced scanning

# **VisionCamera + Google ML Kit**

[Android - Barcode Scanner with Google ML Kit | by Mehmet Gür | MobvenLab Eng | Medium](https://images.openai.com/static-rsc-4/zdQ6pmAlx8iSixvbGCXeQZq8pXg-sqi35JgcP0rAAu1tjoBHADJFahGjGglIlB5XKRB7MCZKjANaNPxDH7DFqMM7Ri0wjhH2IpSYibWddaoWYt26nNj6b-SnFh2h2k_dxzBLbCuyYORIaVwqkpGWikBGs95B-xvUi4STPtBd7Wg?purpose=inline)

[medium.com](https://medium.com/mobvenlab-eng/android-barcode-scanner-with-google-ml-kit-afa5c0fb6118?utm_source=chatgpt.com)

**Why this combination?**

- Camera frames are processed continuously.
- Barcode detection runs through native Android processing.
- You can restrict scanning to EAN-13, EAN-8, UPC and other formats.
- You can optimize the scanning region.
- You avoid repeatedly converting camera images into JavaScript images.

VisionCamera provides a barcode scanner integration using Google ML Kit, including a frame processor plugin.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://visioncamera.margelo.com\&sz=32)

VisionCamera+2



**One important Expo limitation:** VisionCamera's native frame-processing functionality requires a custom native development build. It will not work just by adding the package to an ordinary Expo Go project.

# **3. My proposed ScanStock Fast Scan architecture**

I would design it like this:

## **Fast Scan Processing Pipeline**

**Live Camera**

Continuous video stream

**Frame Processor**

Native camera frame processing

**Google ML Kit**

Detect and decode barcode / QR

**Duplicate Detection Filter**

Ignore repeated detections

**Firestore Lookup**

Find product using barcode index

**Display Product**

Product details appear automatically

The most important optimization is that barcode decoding happens locally on the phone. We don't upload camera frames to Firebase or send them to an online image-recognition API.

Only the decoded barcode string is sent to Firestore.

This reduces network traffic and avoids unnecessary image processing.

# **4. How to achieve the 0.5-second target**

I recommend these optimizations.

### **Optimization 1 – Don't process every frame**

Even if the camera produces 30 FPS, you don't necessarily need to process all 30 frames.

For example:

| Camera frame | Processing |
| ------------ | ---------- |
| Frame 1      | Scan       |
| Frame 2      | Skip       |
| Frame 3      | Skip       |
| Frame 4      | Scan       |
| Frame 5      | Skip       |
| Frame 6      | Skip       |

This reduces CPU workload.

Start by processing approximately 10–15 frames per second and benchmark the results. Increase the rate if necessary.

### **Optimization 2 – Scan only a selected region**

[Case Study - bar code scanning app for Vaillant Group | Freevision.co](https://images.openai.com/static-rsc-4/YhcWz92IA6un3bR1-n0BdBYG0U8UF9OSAb-XWUsblcdm80rnaCcnT1bZeh6tnLO884Uu9JdlMowd6GYsmpTWh8CIwYX51AwGBEFo0wphVM7td4bXV6u8cavS2jM7Zhqrcajghuf6r_T1vi_pUHP7MxVSQQMWW2EgPT--2N1LEVA?purpose=inline)

[freevision.co](https://www.freevision.co/case-studies/application-for-vaillant-group?utm_source=chatgpt.com)

Instead of processing the entire camera frame, define a scanning region.

For example:

- Scan the central 70% of the screen width.
- Scan a suitable horizontal strip.
- Ignore barcodes outside the scanning area.

This can reduce unnecessary processing.

VisionCamera's ML Kit integration supports region-of-interest scanning.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



### **Optimization 3 – Select barcode formats**

Don't enable every possible barcode format if ScanStock only needs a few.

I suggest initially supporting:

```
[
  "EAN_13",
  "EAN_8",
  "UPC_A",
  "UPC_E",
  "CODE_128",
  "CODE_39",
  "QR_CODE"
]
```

Format filtering can improve scanning efficiency.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



### **Optimization 4 – Prevent duplicate scanning**

This is extremely important.

When a barcode is detected, the camera may detect the same barcode again in subsequent frames.

You should implement a scanning lock:

```
if (isProcessing) return;

setIsProcessing(true);

try {
  await findProductByBarcode(barcode);
} finally {
  setIsProcessing(false);
}
```

Also use a short duplicate-detection cooldown. Don't allow the same barcode to trigger repeated database queries while it remains in front of the camera.

### **Optimization 5 – Optimize Firestore lookup**

Remember that barcode decoding and product retrieval are two different operations.

For example:

- Barcode decoding: 100 ms.
- Firestore lookup: 150 ms.
- UI update: 30 ms.

Total: 280 ms.

These are illustrative targets, not measured results.

Use your `barcodeIndex` collection to retrieve the product ID directly instead of searching through every product document.

# **5. Important: How to measure scanning speed**

I suggest making performance measurement part of your coursework.

Record these three measurements:

| Measurement         | Meaning                                |
| ------------------- | -------------------------------------- |
| Detection time      | Time until barcode is decoded          |
| Database time       | Time to retrieve the product           |
| Total response time | Time from detection to product display |

For example:

**ScanStock performance dashboard – Example**

Detection time

# **120 ms**

Database lookup

# **150 ms**

Total response time

# **270 ms**

Example: under 500 ms

Illustrative performance figures, not actual benchmark results.

Test at least 50–100 scans on your actual Android phone, including different barcode sizes, distances, lighting conditions and angles.

For a fair benchmark, measure both successful detection and product lookup separately.

# **6. My final recommendation**

I would actually introduce two scanning modes in ScanStock:

[Business Management Software for East Africa | Bisafi](https://images.openai.com/static-rsc-4/MN_V5Ido93EAvvNiNC9HiA3FwPgmOvwqZW2kCYcPYJknVAw8akASNa5fVOw5RCHBT1Wmg7vRhzP2dJLAG_Cq6yj5zrK3JLmrrkHg3fpC-HSnj-pHXvjG1rpD3xk6Zqly8mgk7gaBjZ5krYoKxddWRGz4M8fc8XsRLOsWo6kYdgY?purpose=inline)

**Fast Scan**

Default mode

- Continuous scanning.
- Barcode and QR detection.
- Automatic product lookup.
- Minimal user interaction.

[Using the Camera as a Barcode Scanner | iDynamics Warehouse Lite](https://images.openai.com/static-rsc-4/t6SYM2AElGi2QSoUZuYWu_vKg4ZqWzErBx5-baRjGEoa6uXwCUWpumH_KWdNDycbltKsevm239rUWDzQxQeChI-xGOqrFVdDymEa_THexOCQQQtb-7qplDJ-BVmOkRUP8Fgd965e13StT4Xmzuz0pvmAzdFtmUJlssPOJlh_fzI?purpose=inline)

**Precision Scan**

- Larger scanning region.
- Zoom controls.
- Useful for small or damaged barcodes.
- Manual retry option.

## **7. Which implementation should we choose?**

There is one architectural decision I recommend making now.

**Choose your scanner technology**

Expo Camera – Easier implementation, native continuous scanning, suitable for a simpler coursework project.

VisionCamera + Google ML Kit – Advanced live frame processing, ROI optimization and greater control over performance.

**Your performance target**

Under 500 ms – Recommended target

Under 300 ms – Aggressive target

Under 1 second – More achievable across different devices

Choose scanner architecture

**My personal technical choice for this project is VisionCamera + Google ML Kit.** Since your main goal is a genuinely fast barcode scanner, it gives us more control over live frames and scanning optimization than a basic camera implementation. It does require a custom Expo development build, but that is a reasonable trade-off for this project.

# me -
For ScanStock, choose VisionCamera + Google ML Kit with native live frame processing. My target is 500 ms. Design the actual optimized Android scanner implementation, dependencies, Expo development build configuration, frame processing code, duplicate detection, Firestore lookup and performance benchmarking.

# **ScanStock: optimized Android live barcode scanner**

We'll use **VisionCamera + Google ML Kit** for continuous native frame processing. The scanner will decode barcodes directly from the camera stream—no photo capture and no sending images to Firebase.

The performance target is **500 ms from barcode entering the camera view to the product result appearing on screen**. That is a target to benchmark, not a guaranteed result: camera focus, barcode quality, device performance and internet latency all affect it.

One important design decision: keep barcode recognition on the Android device, then send only the decoded barcode string to Firestore. Use a direct barcode-index document lookup rather than searching the entire products collection.

## **1. Recommended package and version strategy**

There are two important version details to get right:

- The current ML Kit integration uses **VisionCamera v5 and Nitro Modules**. It is not compatible with older VisionCamera v4 examples.
- The `react-native-vision-camera-mlkit` integration requires React Native 0.86 or newer. Expo SDK 57 uses React Native 0.86; SDK 58 uses React Native 0.88. Check your installed Expo SDK before installing it. [VisionCamera ML Kit requirements](https://github.com/pedrol2b/react-native-vision-camera-mlkit?utm_source=chatgpt.com) · [Expo SDK versions](https://docs.expo.dev/versions/latest/?utm_source=chatgpt.com)&#x20;

  [image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

  GitHub+1



I recommend using the dedicated `react-native-vision-camera-mlkit` package for this implementation. It provides a live-frame barcode API, selective ML Kit installation and an Expo config plugin.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



### **Install dependencies**

From your ScanStock project folder:

```
# Check your existing Expo / React Native versions first
npx expo --version
npm ls expo react-native

# Install VisionCamera and its native dependencies
npm install react-native-vision-camera
npm install react-native-nitro-modules
npm install react-native-nitro-image

# Install live frame processing and ML Kit
npm install react-native-vision-camera-mlkit
npm install react-native-vision-camera-worklets
npm install react-native-worklets

# Install Firebase if it is not already installed
npx expo install firebase

# Check Expo dependency compatibility
npx expo install --check
```

If the ML Kit package reports a peer-dependency conflict with your installed React Native version, stop and resolve that first. Do not force-install incompatible versions with `--force` or `--legacy-peer-deps`.

## **2. Expo development build configuration**

VisionCamera and ML Kit contain native Android code, so **Expo Go cannot run this scanner**. You need a custom development build.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

Expo documentation+1



### `app.json`

Add the ML Kit plugin to your existing Expo configuration. Preserve your existing app name, slug, icons and other settings.

```
{
  "expo": {
    "name": "ScanStock",
    "slug": "scanstock",
    "scheme": "scanstock",
    "plugins": [
      [
        "react-native-vision-camera-mlkit",
        {
          "textRecognition": false,
          "barcodeScanning": true
        }
      ]
    ],
    "android": {
      "permissions": [
        "android.permission.CAMERA"
      ]
    }
  }
}
```

We disable text recognition because ScanStock only needs barcode and QR decoding. This avoids including unnecessary ML Kit OCR components. The plugin configures the native build for barcode scanning.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



### `babel.config.js`

Add the Worklets Babel plugin:

```
module.exports = function (api) {
  api.cache(true);

  return {
    presets: ["babel-preset-expo"],
    plugins: [
      ["react-native-worklets/plugin"]
    ]
  };
};
```

Keep the Worklets plugin in the required position in your Babel configuration, and restart Metro after changing it.

### `eas.json`

Use a development profile for testing on a real Android phone:

```
{
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "preview": {
      "distribution": "internal",
      "android": {
        "buildType": "apk"
      }
    },
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

### **Build and install**

```
npm install -g eas-cli

eas login
eas build:configure

# Create Android development APK
eas build --platform android --profile development
```

Install that APK on your Android phone. Then start Metro:

```
npx expo start --dev-client
```

If you change native dependencies or native plugin settings, rebuild the development client. A normal Metro refresh is not enough.

## **3. Live frame scanner implementation**

Create:

```
components/
  scanner/
    LiveBarcodeScanner.tsx

services/
  barcodeLookupService.ts
```

The scanner uses these settings initially:

| Setting             | Initial value                                      | Reason                                 |
| ------------------- | -------------------------------------------------- | -------------------------------------- |
| Camera              | Rear camera                                        | Better focus and close-up scanning     |
| Frame resolution    | VGA 16:9                                           | Initial lower-cost processing baseline |
| Pixel format        | YUV                                                | Avoid unnecessary RGB conversion       |
| ML Kit scale factor | 1.0                                                | Preserve barcode detail                |
| Formats             | EAN-13, EAN-8, UPC-A, UPC-E, Code 128, Code 39, QR | Avoid scanning irrelevant formats      |
| Scan region         | Center 70% × 45%                                   | Ignore codes outside the viewfinder    |
| Duplicate cooldown  | 1,200 ms                                           | Avoid repeated results                 |
| Frame disposal      | Every frame                                        | Prevent camera-buffer exhaustion       |

These are starting values, not universal optimums. In particular, if small barcodes fail at VGA, test a 720p frame output. The ML Kit integration supports format filtering, YUV frame output, ROI cropping and explicit frame disposal.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

GitHub+1



### `components/scanner/LiveBarcodeScanner.tsx`

This is the central scanner component.

```

import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
} from "react-native";

import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  useFrameOutput,
  CommonResolutions,
} from "react-native-vision-camera";

import { useIsFocused } from "@react-navigation/native";

import { useBarcodeScanning } from "react-native-vision-camera-mlkit";
import { scheduleOnRN } from "react-native-worklets";

import { lookupProductByBarcode } from "../../services/barcodeLookupService";

type ScannerResult = {
  rawValue: string;
  format: string;
  detectionMs: number;
};

type Props = {
  onProductFound: (product: any, barcode: string) => void;
  onNotFound: (barcode: string) => void;
};

const COOLDOWN_MS = 1200;

export default function LiveBarcodeScanner({
  onProductFound,
  onNotFound,
}: Props) {
  const device = useCameraDevice("back");
  const { hasPermission, requestPermission } = useCameraPermission();
  const isFocused = useIsFocused();

  const [status, setStatus] = useState("Point camera at a barcode");
  const [loading, setLoading] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);

  // Prevent duplicate requests from reaching Firestore.
  const inFlightRef = useRef(false);
  const lastScannedRef = useRef("");
  const lastScannedAtRef = useRef(0);

  const { barcodeScanning } = useBarcodeScanning({
    formats: [
      "EAN_13",
      "EAN_8",
      "UPC_A",
      "UPC_E",
      "CODE_128",
      "CODE_39",
      "QR_CODE",
    ],

    scaleFactor: 1,
    invertColors: false,

    // Only process codes inside the central scanning region.
    roi: {
      x: 0.15,
      y: 0.275,
      width: 0.70,
      height: 0.45,
      unit: "normalized",
    },
  });

  const handleDetected = useCallback(
    async (result: ScannerResult) => {
      const now = Date.now();

      // Ignore a duplicate while the previous lookup is running.
      if (inFlightRef.current) return;

      // Ignore the same barcode during the cooldown period.
      if (
        result.rawValue === lastScannedRef.current &&
        now - lastScannedAtRef.current < COOLDOWN_MS
      ) {
        return;
      }

      inFlightRef.current = true;
      lastScannedRef.current = result.rawValue;
      lastScannedAtRef.current = now;

      setLoading(true);
      setStatus(`Detected ${result.format}. Looking up product...`);

      try {
        const lookupStartedAt = Date.now();

        const product = await lookupProductByBarcode(result.rawValue);

        const lookupMs = Date.now() - lookupStartedAt;

        console.log("SCAN PERFORMANCE", {
          barcode: result.rawValue,
          detectionMs: result.detectionMs,
          lookupMs,
          detectionToResultMs:
            result.detectionMs + lookupMs,
        });

        if (product) {
          setStatus("Product found");
          onProductFound(product, result.rawValue);
        } else {
          setStatus("Product not found");
          onNotFound(result.rawValue);
        }
      } catch (error) {
        console.error("Barcode lookup failed:", error);
        setStatus("Lookup failed. Check your connection.");
      } finally {
        setLoading(false);
        inFlightRef.current = false;
      }
    },
    [onProductFound, onNotFound]
  );

  // Native frame processing happens away from the normal React render path.
  const frameOutput = useFrameOutput({
    targetResolution: CommonResolutions.VGA_16_9,
    pixelFormat: "yuv",

    onFrame(frame) {
      "worklet";

      const startedAt = Date.now();

      try {
        const result = barcodeScanning(frame, {
          outputOrientation: "portrait",
        });

        for (const barcode of result.barcodes) {
          // Ignore possible candidates without a decoded value.
          if (!barcode.rawValue || barcode.isPotential) continue;

          scheduleOnRN(handleDetected, {
            rawValue: barcode.rawValue,
            format: barcode.formatName,
            detectionMs: Date.now() - startedAt,
          });

          // One result per frame is enough for inventory lookup.
          break;
        }
      } finally {
        // Every frame must be disposed exactly once.
        frame.dispose();
      }
    },
  });

  if (!hasPermission) {
    return (
      <View style={styles.center}>
        <Text style={styles.message}>
          ScanStock needs camera permission to scan barcodes.
        </Text>

        <Pressable
          style={styles.button}
          onPress={requestPermission}
        >
          <Text style={styles.buttonText}>Allow Camera</Text>
        </Pressable>
      </View>
    );
  }

  if (!device) {
    return (
      <View style={styles.center}>
        <Text>No rear camera is available.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={isFocused && hasPermission && !loading}
        outputs={[frameOutput]}
        constraints={[{ resolutionBias: frameOutput }]}
        torch={torchEnabled ? "on" : "off"}
      />

      <View pointerEvents="none" style={styles.overlay}>
        <View style={styles.scanWindow} />
        <Text style={styles.instruction}>
          Place the barcode inside the box
        </Text>
      </View>

      <View style={styles.bottomPanel}>
        <Text style={styles.status}>{status}</Text>

        {loading && <ActivityIndicator color="#ffffff" />}

        <Pressable
          style={styles.torchButton}
          onPress={() => setTorchEnabled(value => !value)}
        >
          <Text style={styles.buttonText}>
            {torchEnabled ? "Turn Torch Off" : "Turn Torch On"}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  message: {
    textAlign: "center",
    marginBottom: 16,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
  scanWindow: {
    width: "75%",
    height: 180,
    borderWidth: 3,
    borderColor: "#22C55E",
    borderRadius: 16,
    backgroundColor: "transparent",
  },
  instruction: {
    color: "#fff",
    marginTop: 18,
    fontSize: 15,
  },
  bottomPanel: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 22,
    backgroundColor: "rgba(0,0,0,0.72)",
    alignItems: "center",
    gap: 12,
  },
  status: {
    color: "#fff",
    fontSize: 15,
    textAlign: "center",
  },
  button: {
    backgroundColor: "#2563EB",
    padding: 14,
    borderRadius: 10,
  },
  torchButton: {
    backgroundColor: "#334155",
    padding: 12,
    borderRadius: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
  },
});

```

**Important implementation notes**

1. The camera is paused while a product lookup is in progress. That prevents a stream of duplicate detections from creating multiple Firestore requests.
2. The ROI is configured in normalized frame coordinates. The viewfinder is a visual guide; you should verify that its position matches the actual camera crop on your test phone.
3. The code uses a VGA baseline to get a first performance measurement. If the scanner misses small or distant EAN barcodes, test 720p and compare the results.
4. `detectionMs` measures the time spent inside the ML Kit call for the detected frame. It does not include the wait for the next camera frame.
5. The example uses the current Worklets `scheduleOnRN` API to deliver the result to the React Native runtime.&#x20;

   [image](https://www.google.com/s2/favicons?domain=https://docs.swmansion.com\&sz=32)

   SWMansion Docs+1



This is the main integration pattern; because the library is a rapidly evolving native dependency, confirm the exact installed package's TypeScript signatures during the first build rather than mixing it with older VisionCamera v4 examples.

## **4. Firestore barcode lookup**

Your Firestore structure already includes a barcode index:

```
users/
  {userId}/
    products/
      {productId}

    barcodeIndex/
      {barcodeKey}
        productId
        createdAt

    scanHistory/
      {scanId}
```

This is important for speed. Instead of searching every product document, the scanner reads one index document and then reads the matching product.

### `services/barcodeLookupService.ts`

```

import {
  doc,
  getDoc,
  addDoc,
  collection,
  serverTimestamp,
} from "firebase/firestore";

import { getAuth } from "firebase/auth";
import { db } from "./firebase";

export async function lookupProductByBarcode(
  barcode: string
) {
  const user = getAuth().currentUser;

  if (!user) {
    throw new Error("User is not authenticated");
  }

  const cleanBarcode = barcode.trim();

  if (!cleanBarcode) {
    throw new Error("Invalid barcode");
  }

  // Encode the value so a slash cannot become a Firestore path separator.
  const barcodeKey = encodeURIComponent(cleanBarcode);

  // Firestore document IDs have a size limit.
  if (new TextEncoder().encode(barcodeKey).length > 1400) {
    throw new Error("Barcode or QR value is too long");
  }

  const userRef = user.uid;

  // Step 1: Direct barcode-index lookup.
  const indexRef = doc(
    db,
    "users",
    userRef,
    "barcodeIndex",
    barcodeKey
  );

  const indexSnapshot = await getDoc(indexRef);

  if (!indexSnapshot.exists()) {
    void saveScanHistory(
      userRef,
      cleanBarcode,
      null,
      "not_found"
    );

    return null;
  }

  const indexData = indexSnapshot.data();
  const productId = indexData.productId;

  if (typeof productId !== "string" || !productId) {
    throw new Error("Invalid barcode index record");
  }

  // Step 2: Read the product directly.
  const productRef = doc(
    db,
    "users",
    userRef,
    "products",
    productId
  );

  const productSnapshot = await getDoc(productRef);

  if (!productSnapshot.exists()) {
    void saveScanHistory(
      userRef,
      cleanBarcode,
      productId,
      "not_found"
    );

    return null;
  }

  const product = {
    id: productSnapshot.id,
    ...productSnapshot.data(),
  };

  // Do not wait for history writing before showing the product.
  void saveScanHistory(
    userRef,
    cleanBarcode,
    productId,
    "found"
  );

  return product;
}

async function saveScanHistory(
  userId: string,
  scannedValue: string,
  productId: string | null,
  result: "found" | "not_found"
) {
  try {
    await addDoc(
      collection(db, "users", userId, "scanHistory"),
      {
        scannedValue,
        productId,
        result,
        scanType: isQrValue(scannedValue) ? "qr" : "barcode",
        scannedAt: serverTimestamp(),
      }
    );
  } catch (error) {
    // History failure must not prevent the scan result from appearing.
    console.warn("Could not save scan history:", error);
  }
}

function isQrValue(value: string) {
  // Prefer the actual ML Kit format in your final history implementation.
  // This is only a simple placeholder for this service example.
  return value.startsWith("SS1.");
}

```

For accurate history, pass the actual detected `formatName` from the scanner to the service. The `isQrValue` helper above is only a placeholder; a QR code can contain a numeric string, and a barcode can contain text.

**Keep the barcode index synchronized.** When a product is created or its barcode changes, create, update or delete the corresponding index document in the same Firestore transaction as the product change. Enforce uniqueness within each user's inventory. Do not allow two products belonging to the same user to claim the same barcode.

### **Product lookup timing**

The lookup path is:

**Camera frame**

Continuous Android camera stream

**Google ML Kit**

Decode barcode locally on the phone

**Firestore barcode index**

Read one document using the decoded value

**Product document**

Fetch the matching product details

**Show product**

Display the result without waiting for scan-history writing

## **5. Improve duplicate detection and timing measurements**

The scanner already has a JavaScript-side duplicate lock and cooldown. I would make one small improvement to its timing data: measure from the instant ML Kit detects the code, not just by adding the ML Kit processing duration to the Firestore duration.

Update the scanner result type:

```
type ScannerResult = {
  rawValue: string;
  format: string;
  detectionMs: number;
  detectedAt: number;
};
```

Inside `onFrame`, change the scheduling call to:

```
const detectedAt = Date.now();

scheduleOnRN(handleDetected, {
  rawValue: barcode.rawValue,
  format: barcode.formatName,
  detectionMs: Date.now() - startedAt,
  detectedAt,
});
```

Then measure the actual end-to-end result:

```
const lookupStartedAt = Date.now();

const product = await lookupProductByBarcode(result.rawValue);

const lookupMs = Date.now() - lookupStartedAt;
const totalMs = Date.now() - result.detectedAt;

console.log({
  detectionMs: result.detectionMs,
  lookupMs,
  totalMs,
});
```

This measures from ML Kit's detection of a code through the Firestore lookup to the result being available to the JavaScript code. It excludes the time the user spends positioning the barcode and the subsequent screen-render time, so add a separate UI measurement if you want to measure the exact time until the product is visibly displayed.

## **6. Benchmark the 500 ms target**

Do not use only the average time. A scanner that usually takes 200 ms but occasionally takes 1,200 ms may still feel unreliable.

I recommend measuring three timings:

| Measurement       | What it tells you                                       |
| ----------------- | ------------------------------------------------------- |
| ML Kit detection  | Time spent decoding a frame                             |
| Firestore lookup  | Time to find the product online                         |
| End-to-end result | Time from decoded barcode to product result being ready |

For your coursework, use the end-to-end result as the main performance measure.

**ScanStock performance acceptance criteria**

Target end-to-end result

# **≤ 500 ms**

**Recommended p50**

≤ 300 ms

**Recommended p95**

≤ 500 ms

**Test sample**

100 scans

**Duplicate lookup requests**

0 per accepted scan

These are proposed project acceptance criteria, not measured results.

### **Test procedure**

1. Install a development or release APK on a physical Android phone.
2. Add at least 20 products with different barcode formats.
3. Test EAN-13, EAN-8, UPC-A, UPC-E, Code 128 and QR codes.
4. Scan each code multiple times under different conditions.
5. Record the three timing measurements.
6. Calculate median (p50), p95 and maximum time.

Test these conditions:

| Test condition        | What to check                       |
| --------------------- | ----------------------------------- |
| Good lighting         | Normal scanning speed               |
| Low lighting          | Focus and torch performance         |
| Small barcode         | Resolution and decoding reliability |
| Close distance        | Whether the camera can focus        |
| Moving barcode        | Detection under motion              |
| Different angles      | Recognition reliability             |
| Slow internet         | Firestore lookup impact             |
| Repeated same barcode | Duplicate prevention                |

### **Suggested benchmark spreadsheet**

Use this structure for your results:

| Scan | Format   | ML Kit (ms) | Firestore (ms) | Total (ms) | Result |
| ---- | -------- | ----------- | -------------- | ---------- | ------ |
| 1    | EAN-13   | —           | —              | —          | —      |
| 2    | QR       | —           | —              | —          | —      |
| 3    | Code 128 | —           | —              | —          | —      |
| 4    | EAN-8    | —           | —              | —          | —      |
| 5    | UPC-A    | —           | —              | —          | —      |

The dashes are deliberately blank: these need to be filled with actual device measurements.

### **Optimization order if you miss 500 ms**

1. **Check Firestore latency first.** If ML Kit is fast but Firestore is slow, changing camera resolution will not solve the problem.
2. **Keep the barcode index lookup.** Avoid queries across the whole product collection.
3. **Keep scan formats restricted.** Only add formats that ScanStock genuinely supports.
4. **Try a smaller ROI.** Compare the central scanning area with a larger area. Keep it large enough for users to position the barcode comfortably.
5. **Compare VGA and 720p.** Higher resolution can improve small-barcode detection but may increase processing time.
6. **Test autofocus and torch.** Blurry or poorly illuminated codes can take longer to decode.
7. **Avoid excessive React rendering.** Only update the UI when scan status or product data changes.

For a product lookup app, I would not add aggressive frame throttling until you have measured the initial implementation. The first priority is to get a reliable result quickly; unnecessary throttling can increase the time before the barcode is detected.

## **7. Important production improvements**

Before treating this as finished, add these protections:

- **Reset/rescan:** Add a button to clear the previous scan and unlock scanning immediately.
- **Camera lifecycle:** Stop the camera when the user leaves the scanner screen.
- **Error handling:** Show separate messages for permission errors, camera errors, missing products and internet errors.
- **Barcode uniqueness:** Enforce unique barcode index entries per user using a Firestore transaction.
- **QR validation:** Only treat QR codes as product identifiers if they match your ScanStock product QR format or an indexed QR value. Do not automatically open arbitrary URLs.
- **History accuracy:** Pass the detected format into the history service rather than guessing QR versus barcode from the scanned text.
- **Security:** Firestore rules must verify that the signed-in UID owns the product, index and scan-history records.
- **History performance:** Save history asynchronously so that a slow history write does not delay the product display.

For the first version, keep the camera scanner and Firestore lookup separate. That makes it easier to test decoding speed independently from internet speed.

## **8. Final ScanStock scanner architecture**

## **ScanStock Android scanner**

Selected architecture

**VisionCamera**

Live camera frames

**Google ML Kit**

Native decoding

**Duplicate detection**

One lookup per scan

**Firebase Firestore**

Direct index lookup

**Product result**

Display product details

**My recommendation:** build this scanner on Android first, get it working on a real phone, and benchmark before adding more features. The biggest risk to your 500 ms goal is likely to be the online lookup rather than the barcode decoding itself.

One compatibility detail I need before giving you exact, copy-paste-ready version pins: **which Expo SDK version is your current ScanStock project using?**

You can find it by running:

```
npm ls expo react-native
```

Paste the output, and I can align the native dependencies and resolve any version conflicts before you build.

### **Technical references**

- [VisionCamera ML Kit integration and Expo plugin](https://github.com/pedrol2b/react-native-vision-camera-mlkit?utm_source=chatgpt.com)&#x20;

  [image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

  GitHub+1

- [ML Kit live-frame barcode API](https://github.com/pedrol2b/react-native-vision-camera-mlkit/blob/main/docs/barcode-scanning.md?utm_source=chatgpt.com)&#x20;

  [image](https://www.google.com/s2/favicons?domain=https://github.com\&sz=32)

  GitHub

- [Expo development builds and custom native libraries](https://docs.expo.dev/workflow/customizing/?utm_source=chatgpt.com)&#x20;

  [image](https://www.google.com/s2/favicons?domain=https://docs.expo.dev\&sz=32)

  Expo documentation

- [React Native Worklets scheduling](https://docs.swmansion.com/react-native-worklets/docs/0.13/threading/scheduleOnRN/?utm_source=chatgpt.com)&#x20;

  [image](https://www.google.com/s2/favicons?domain=https://docs.swmansion.com\&sz=32)

  SWMansion Docs


# Markup -
- [markup](markup\ScanStock Mobile Inventory App Mockup.png)


# me -
give step by step for setup firebase, fireston and image for supabase

# **ScanStock backend setup: Firebase + Firestore + Supabase Storage**

For ScanStock, I recommend this combination:

- **Firebase Authentication** – register, login and manage user accounts.
- **Cloud Firestore** – store products, barcode indexes, scan history and stock movements.
- **Supabase Storage** – store product images uploaded from the camera or phone gallery.

This means Firebase manages users and inventory data, while Supabase stores image files. You do not need Firebase Storage if you choose Supabase for images.

**ScanStock architecture**

**React Native Expo app**

ScanStock on Android

**Firebase**

Authentication

Cloud Firestore

**Supabase**

Storage bucket

Product images

Firestore stores each product's image URL; the actual image file is stored in Supabase.

## **1. Create your Firebase project**

[Free Firebase Icon Logo Vector Download | Logowik](https://images.openai.com/static-rsc-4/iuFVYqpesxjVdX4Zi9JPMABcT7lhd-tBNhReEFEUsBpIZH6PoLYnCubHWtnj_KbNFQO-XNEBNkDod20izYnD4cAwbdlsu50JU4y_WBvR_hkHX5hoXgVhpS-MKr3onF8D81FGzEYxjQkXHACz6m4Tagloq09E4684kL1WIC0b758?purpose=inline)

**Firebase Console**

[Open Firebase Console](https://console.firebase.google.com/?utm_source=chatgpt.com)

1. Sign in using your Google account.
2. Click **Create a project**.
3. Enter the project name: `ScanStock`.
4. Continue through the setup.
5. Google Analytics is optional; you can disable it for this coursework project.
6. Click **Create project**.

Your Firebase project is now created.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://firebase.google.com\&sz=32)

Firebase



### **Register your Android app**

1. Open your Firebase project.
2. Click the Android icon to add an Android app.
3. Enter your Android package name, for example:

   `com.scanstock.app`
4. Enter the app nickname: `ScanStock Android`.
5. Click **Register app**.

Make sure the package name matches the Android package name in your Expo configuration. Once registered, download `google-services.json` if you intend to use native Firebase Android configuration. For the JavaScript SDK setup below, you will use the Firebase web configuration instead.

### **Get your Firebase configuration**

1. Open the project settings using the gear icon.
2. Find **Your apps**.
3. Select the Web app option (`</>`) if you haven't registered one.
4. Give it the nickname `ScanStock Web SDK`.
5. Register the app.
6. Copy the Firebase configuration values.

It looks similar to this:

```
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.firebasestorage.app",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID",
};
```

These are Firebase client configuration values, not Admin SDK credentials. Never put a Firebase service-account private key in your mobile app.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://firebase.google.com\&sz=32)

Firebase+1



## **2. Enable Firebase Authentication**

1. In Firebase Console, select **Build → Authentication**.
2. Click **Get started**.
3. Open **Sign-in method**.
4. Select **Email/Password**.
5. Enable Email/Password.
6. Save.

[Integrating Firebase Authentication and Google Sign In - To Do App #1](https://images.openai.com/static-rsc-4/cJcm-50Q5lVKZamvgpWHvBKGPLWuZq9lX4ISh3pm15WPAKRAbLYgJhMpg6I1N80R6f6HcgMSkN9c2GpYu0Dg9pOU8YD4YoMN1nWHv14lAXw_tp5j_D_8FdczfxbDkvgbYbvStudmvtdZzyvjYCfmQbJX9BCb1qDNZM5tHnRcIEQ?purpose=inline)

[blog.flutterflow.io](https://blog.flutterflow.io/firebase-authentication/?utm_source=chatgpt.com)

ScanStock can now register users and authenticate them using email and password.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://firebase.google.com\&sz=32)

Firebase+1



## **3. Create your Cloud Firestore database**

[100,000 Users on Firebase Firestore | by Anthony Dito | Medium](https://images.openai.com/static-rsc-4/q9fz3Fvlt1ujsKzCjLFKi1rhcwMR70nByJ1hzzu-NsOicovL0evBUJJtaYpkMOSZqMXeER0O44f_0dQIttUFVrsFPD7DdiO5nxAiwIxw6aw_lLZLMDyN8F5cY7RthhUwFUc1mPojg_HvHIodLiJtNbNPn8ZLz1QTH0tnu04tNGc?purpose=inline)

**Cloud Firestore**

[Open Firebase Console](https://console.firebase.google.com/?utm_source=chatgpt.com)

1. In Firebase Console, open **Build → Firestore Database**.
2. Click **Create database**.
3. Choose **Standard edition**.
4. Choose a database location.
5. Select **Start in production mode**.
6. Click **Create**.

Choose a location close to your intended users where available, and be careful: the database location is difficult to change after creation. Firestore production mode starts with restrictive rules, which is a good starting point.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://firebase.google.com\&sz=32)

Firebase



### **Create your database structure**

Firestore uses collections and documents, rather than traditional SQL tables.

Use this structure for ScanStock:

**users**

`{userId}`

User document

name, email, createdAt, photoURL

&#x20;**products**

Product name, barcode, category, quantity, price, imageUrl

&#x20;**barcodeIndex**

Barcode document ID → productId

&#x20;**scanHistory**

Scanned value, format, result, scannedAt

&#x20;**stockMovements**

Movement type, quantity, previousQuantity, newQuantity

You do not have to create every collection manually. Firestore creates collections and documents automatically when your app writes its first record.

Example product document:

```
{
  "name": "Coca-Cola",
  "barcode": "5449000000996",
  "barcodeType": "EAN_13",
  "category": "Beverages",
  "quantity": 12,
  "price": 1.5,
  "lowStockThreshold": 5,
  "imageUrl": "SUPABASE_IMAGE_URL",
  "createdAt": "SERVER_TIMESTAMP",
  "updatedAt": "SERVER_TIMESTAMP"
}
```

Keep the barcode as a **string**, not a number, so leading zeros are preserved.

## **4. Configure Firestore security rules**

Open **Firestore Database → Rules**.

For an initial user-private development structure, use this owner-only rule:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    match /users/{userId} {

      allow read, write:
        if request.auth != null
        && request.auth.uid == userId;

      match /{document=**} {

        allow read, write:
          if request.auth != null
          && request.auth.uid == userId;
      }
    }
  }
}
```

Click **Publish**.

This gives each signed-in user access only to documents under their own UID. It is a starting ownership rule, not complete production validation: before release, add checks for allowed fields, types, quantity limits, immutable ownership and valid stock movements.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://firebase.google.com\&sz=32)

Firebase+1



## **5. Install Firebase in your Expo project**

Open the ScanStock project in VS Code or your terminal.

Run:

```
npx expo install firebase
npx expo install @react-native-async-storage/async-storage
```

Create this file:

`services/firebase.ts`

```

import { initializeApp, getApp, getApps } from "firebase/app";

import {
  initializeAuth,
  getAuth,
  getReactNativePersistence,
} from "firebase/auth";

import AsyncStorage from "@react-native-async-storage/async-storage";

import { getFirestore } from "firebase/firestore";

// Replace these values with your Firebase Web App config.
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};

const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApp();

export const auth = (() => {
  try {
    return initializeAuth(app, {
      persistence: getReactNativePersistence(AsyncStorage),
    });
  } catch {
    return getAuth(app);
  }
})();

export const db = getFirestore(app);

```

This initializes Firebase Authentication with persistent login storage and initializes Firestore.

### **Test Firebase registration**

Create `services/authService.ts`:

```

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";

import {
  doc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";

import { auth, db } from "./firebase";

export async function registerUser(
  name: string,
  email: string,
  password: string
) {
  const result = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  await updateProfile(result.user, {
    displayName: name,
  });

  await setDoc(doc(db, "users", result.user.uid), {
    name,
    email: email.trim(),
    photoURL: null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return result.user;
}

export async function loginUser(
  email: string,
  password: string
) {
  const result = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  return result.user;
}

export async function logoutUser() {
  await signOut(auth);
}

```

Test by registering an account. Then open Firebase Console:

- Authentication → Users: your registered account should appear.
- Firestore Database → Data → users: your UID document should appear.

If both appear, Firebase Authentication and Firestore are connected.

## **6. Create your Supabase project for product images**

[Vercel: Qué es, cómo funciona y para qué sirve en Vibe Coding](https://images.openai.com/static-rsc-4/aK3jlgb5koW8jvp9csdHApJIyRVc7aIX0rGbUfl1r9wb0KL55TAHB71QfhKpLr9GNeYQdC_B-MBye4IOKTJhH_gCEoYBCeA29ZRUVe_V3yW0wmgIhOtq2Pcjnytlmxl7ngmFU8NKi2N7g4kqGGHoVlZkXMiwo3gqsWgztUr7TYw?purpose=inline)

**Supabase**

[Open Supabase Dashboard](https://supabase.com/dashboard?utm_source=chatgpt.com)

1. Create a Supabase account.
2. Click **New project**.
3. Choose your organization.
4. Enter project name: `ScanStock`.
5. Create a strong database password and save it somewhere safe.
6. Select a region close to your users, if available.
7. Click **Create new project**.
8. Wait for the project to finish provisioning.

We will use only Supabase Storage for this design, not its database or authentication.

### **Create an image bucket**

1. Open your Supabase project.
2. Go to **Storage**.
3. Click **New bucket**.
4. Set the bucket name to:

`product-images`

5. Keep the bucket **Private**.
6. Set an upload size limit, for example 5 MB.
7. Allow image formats such as JPEG, PNG and WebP.
8. Click **Create bucket**.

[Supabase Setup – Builderkit.ai](https://images.openai.com/static-rsc-4/agr4w2Uh8O_RuYesKDmQTdpYn6GFHJ_QqzUjxkxL0wTJMfQKRH7BRy9-SvM2-fnDdBLPSG7Pe9Jxd1pv2onp1Dt8n7klvMTj3dbCuwhbQjmpzfdBc6wVa-VTQ8zwIsimWcCYIWVTpw4Orm_pK_uFs3PprYBHQc0e6UjmLkbOh0I?purpose=inline)

[docs.builderkit.ai](https://docs.builderkit.ai/setup/supabase?utm_source=chatgpt.com)

A private bucket is preferable because product images belong to individual users. Public buckets allow anyone with an object's URL to retrieve it.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://supabase.com\&sz=32)

Supabase Docs



## **7. Connect Firebase Authentication to Supabase**

Important security step

Because ScanStock uses Firebase Authentication, Supabase must recognize Firebase's user token. Otherwise, Supabase cannot securely identify which user is uploading an image.

Supabase supports Firebase as a third-party authentication provider, so you do not need to create a second account system.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://supabase.com\&sz=32)

Supabase Docs+1



### **Step A — Get your Firebase Project ID**

In Firebase Console:

1. Open Project settings.
2. Find **Project ID**.
3. Copy it.

### **Step B — Add Firebase to Supabase**

In Supabase Dashboard:

1. Open **Authentication**.
2. Open **Sign In / Providers** or **Third-Party Auth** (the exact menu label can vary).
3. Find **Firebase**.
4. Enable the Firebase integration.
5. Paste your Firebase Project ID.
6. Save the integration.

### **Step C — Add the authenticated role to Firebase tokens**

Supabase requires the Firebase JWT to include this custom claim:

```
{
  "role": "authenticated"
}
```

This must be set securely using the Firebase Admin SDK on a trusted server, such as a Firebase Cloud Function. Do not set it from the mobile app.

For a newly registered account, a Cloud Function can assign the claim:

```
const { onUserCreated } =
  require("firebase-functions/v2/identity");

const { initializeApp } =
  require("firebase-admin/app");

const { getAuth } =
  require("firebase-admin/auth");

initializeApp();

exports.setSupabaseRole = onUserCreated(
  async (event) => {
    await getAuth().setCustomUserClaims(
      event.data.uid,
      { role: "authenticated" }
    );
  }
);
```

After the claim is assigned, refresh the user's Firebase ID token before making the first Supabase request:

```
await auth.currentUser?.getIdToken(true);
```

Existing accounts also need the claim assigned through a trusted Admin SDK script. Do not skip this step: without the role, Supabase may treat the request as anonymous.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://supabase.com\&sz=32)

Supabase Docs



## **8. Create the Supabase client in Expo**

Install the dependencies:

```
npm install @supabase/supabase-js
npm install base64-arraybuffer

npx expo install react-native-url-polyfill
npx expo install expo-file-system
npx expo install expo-image-picker
```

### **Get Supabase API details**

In Supabase:

1. Open **Project Settings → API** (or the **Connect** panel).
2. Copy the Project URL.
3. Copy the Publishable key.

Do not copy the `service_role` key into your app. It has elevated privileges and must remain on a trusted server.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://supabase.com\&sz=32)

Supabase Docs+1



Create a `.env` file in the root of ScanStock:

```
EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Add `.env` to `.gitignore` if it isn't already there. Remember that Expo public variables are included in the app bundle; the publishable key is designed for client use, but security must come from RLS policies.

### **Create&#x20;**`services/supabase.ts`

```

import "react-native-url-polyfill/auto";

import { createClient } from "@supabase/supabase-js";
import { auth } from "./firebase";

const supabaseUrl =
  process.env.EXPO_PUBLIC_SUPABASE_URL!;

const supabaseKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

export const supabase = createClient(
  supabaseUrl,
  supabaseKey,
  {
    accessToken: async () => {
      const user = auth.currentUser;

      if (!user) return null;

      return await user.getIdToken();
    },
  }
);

```

This passes the current Firebase ID token to Supabase for Storage requests. Do not add Supabase's own Auth session handling to this client; Firebase remains the only sign-in system.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://supabase.com\&sz=32)

Supabase Docs



## **9. Secure the Supabase image bucket**

Go to **Supabase → SQL Editor → New query**.

Paste this SQL and run it:

```

-- Allow each Firebase user to upload images
-- only inside their own UID folder.

CREATE POLICY "Users upload their own product images"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
);

-- Allow users to view their own images.
CREATE POLICY "Users view their own product images"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
);

-- Allow users to delete their own images.
CREATE POLICY "Users delete their own product images"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
);

```

The policy compares the first folder name with the Firebase UID from the verified JWT. Firebase UIDs are strings, so use the `sub` claim rather than `auth.uid()`, which expects a UUID in Supabase.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://supabase.com\&sz=32)

Supabase Docs+1



Your image storage paths will look like this:

```
product-images/
  FIREBASE_USER_UID/
    PRODUCT_ID/
      product-image.jpg
```

For example:

```
product-images/
  abc123firebaseuid/
    product001/
      product-image.jpg
```

This makes sure one user cannot access another user's image files through the Storage API.

## **10. Upload product images from Android**

When a user adds a product, they can choose an image from the gallery or take a photo using the camera.

For the initial implementation, use Expo Image Picker.

### `services/imageService.ts`

```

import * as ImagePicker from "expo-image-picker";
import * as FileSystem from "expo-file-system/legacy";

import { decode } from "base64-arraybuffer";

import { auth } from "./firebase";
import { supabase } from "./supabase";

const BUCKET = "product-images";

export async function chooseProductImage() {
  const permission =
    await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    throw new Error("Gallery permission denied");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled) return null;

  return result.assets[0].uri;
}

export async function takeProductPhoto() {
  const permission =
    await ImagePicker.requestCameraPermissionsAsync();

  if (!permission.granted) {
    throw new Error("Camera permission denied");
  }

  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.8,
  });

  if (result.canceled) return null;

  return result.assets[0].uri;
}

export async function uploadProductImage(
  imageUri: string,
  productId: string
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please login first");
  }

  const base64 = await FileSystem.readAsStringAsync(
    imageUri,
    {
      encoding: FileSystem.EncodingType.Base64,
    }
  );

  const fileData = decode(base64);

  const filePath =
    `${user.uid}/${productId}/product-image.jpg`;

  const { data, error } = await supabase.storage
    .from(BUCKET)
    .upload(filePath, fileData, {
      contentType: "image/jpeg",
      upsert: true,
      cacheControl: "3600",
    });

  if (error) {
    throw error;
  }

  return data.path;
}

export async function getProductImageUrl(
  imagePath: string
) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(imagePath, 60 * 60);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

export async function deleteProductImage(
  imagePath: string
) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .remove([imagePath]);

  if (error) {
    throw error;
  }
}

```

React Native uploads should use an `ArrayBuffer` decoded from Base64 rather than relying on browser `Blob` or `File` handling.&#x20;

[image](https://www.google.com/s2/favicons?domain=https://supabase.com\&sz=32)

Supabase Docs+1



**Important:** The example assumes you convert selected images to JPEG before upload. If you allow PNG or WebP, detect the actual format and use a matching extension and content type.

### **Save the image path in Firestore**

When creating a product, save the returned `data.path` in the product document:

```
{
  name: "Coca-Cola",
  barcode: "5449000000996",
  quantity: 12,
  price: 1.50,

  imagePath:
    "abc123firebaseuid/product001/product-image.jpg"
}
```

Use `imagePath` rather than a permanent `imageUrl`. Because the bucket is private, generate a signed URL when displaying the image. Signed URLs expire, so refresh them when necessary.

Because the upload code uses `upsert: true`, also add an update policy in the SQL Editor:

```
CREATE POLICY "Users update their own product images"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
)
WITH CHECK (
  bucket_id = 'product-images'
  AND (storage.foldername(name))[1] = (auth.jwt() ->> 'sub')
);
```

Without this, replacing an existing image may fail.

## **11. Connect everything when saving a product**

Your product creation workflow should be:

1. Generate a Firestore product ID.
2. Select a product photo from the camera or gallery.
3. Upload the image to the user's Supabase folder.
4. Get the returned image path.
5. Save the product details and image path in Firestore.
6. Create the barcode index document.

For example:

```
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "./firebase";
import { uploadProductImage } from "./imageService";

export async function addProduct(
  name: string,
  barcode: string,
  quantity: number,
  price: number,
  imageUri: string
) {
  const user = auth.currentUser;

  if (!user) {
    throw new Error("Not authenticated");
  }

  const productRef = doc(
    db,
    "users",
    user.uid,
    "products",
    // Generate a unique Firestore ID.
    crypto.randomUUID()
  );

  const productId = productRef.id;

  // Upload image to Supabase.
  const imagePath = await uploadProductImage(
    imageUri,
    productId
  );

  // Save product to Firestore.
  await setDoc(productRef, {
    name,
    barcode,
    quantity,
    price,
    imagePath,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return productId;
}
```

This is a simplified example. Your final product service should also create the barcode index atomically with the product, check barcode uniqueness and handle image cleanup if the Firestore write fails. Use Firestore transactions for the product and barcode index records.

## **12. Final setup checklist**

**Backend setup progress**

# **0%**

0 of 14 completed

Create ScanStock Firebase project

Register Android and Web apps

Enable Email/Password Authentication

Create Cloud Firestore database

Publish owner-only Firestore rules

Install Firebase SDK in Expo

Register Supabase project

Create private product-images bucket

Configure Firebase third-party authentication in Supabase

Assign authenticated custom claims to Firebase users

Create Supabase Storage RLS policies

Configure Supabase client in Expo

Test image upload and signed URL display

Save imagePath in Firestore

## **Useful official documentation**

- [Firebase JavaScript SDK setup](https://firebase.google.com/docs/web/setup?utm_source=chatgpt.com)
- [Firebase Authentication](https://firebase.google.com/docs/auth/web/start?utm_source=chatgpt.com)
- [Cloud Firestore](https://firebase.google.com/docs/firestore/quickstart?utm_source=chatgpt.com)
- [Firebase authentication with Supabase](https://supabase.com/docs/guides/auth/third-party/firebase-auth?utm_source=chatgpt.com)
- [Supabase Storage](https://supabase.com/docs/guides/storage?utm_source=chatgpt.com)
- [Supabase Storage security policies](https://supabase.com/docs/guides/storage/security/access-control?utm_source=chatgpt.com)

**My recommendation:** Complete sections 1–5 first and test Firebase registration and Firestore. Then set up Supabase and its Firebase authentication integration before attempting image uploads. This makes troubleshooting much easier because you'll know which service is causing a problem.

--- 

# *Final name* - scanqivo