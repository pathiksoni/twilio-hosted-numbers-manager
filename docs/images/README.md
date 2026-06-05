# Documentation Images

This directory contains images used in the project documentation.

## Required Images

To complete the documentation, add the following images to this directory:

### 1. Banner Image
**File:** `banner.png`  
**Recommended Size:** 1200x400px  
**Description:** Project banner/hero image for the README header  
**Content Suggestions:**
- Twilio branding colors (red/white)
- Phone/workflow icons
- Project name and tagline
- Professional, modern design

### 2. Dashboard Screenshots

#### Login Screen
**File:** `dashboard-login.png`  
**Recommended Size:** 800x600px  
**Description:** Screenshot of the dashboard login page  
**What to capture:**
- Login form with username/password fields
- Twilio branding
- Clean, modern UI

#### Dashboard Overview
**File:** `dashboard-overview.png`  
**Recommended Size:** 1200x800px  
**Description:** Main dashboard view with metrics  
**What to capture:**
- Metrics cards (Total Orders, Completed, Tracking, Migrated)
- Navigation tabs
- Header with logged-in user info

#### Orders Management
**File:** `dashboard-orders.png`  
**Recommended Size:** 1200x800px  
**Description:** Orders tab showing active orders  
**What to capture:**
- Orders table with order details
- Order status badges
- Action buttons
- Empty state if no orders

#### Create Order Form
**File:** `dashboard-create-order.png`  
**Recommended Size:** 1200x800px  
**Description:** Create order form  
**What to capture:**
- Form fields (Phone Number, Address SID, Email)
- Optional configuration section
- Create button
- Form validation

#### Configuration Panel
**File:** `dashboard-config.png`  
**Recommended Size:** 1200x800px  
**Description:** Global configuration settings  
**What to capture:**
- Configuration form
- Global settings fields
- Save/Reload buttons
- Toggle switches

### 3. Architecture Diagrams

#### Architecture Overview
**File:** `architecture.png`  
**Recommended Size:** 1000x800px  
**Description:** System architecture diagram  
**Content Suggestions:**
```
┌─────────────────┐
│  Your App       │
│  (API Calls)    │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────┐
│  Twilio Serverless          │
│  ┌──────┐  ┌──────┐        │
│  │ API  │  │ Auth │        │
│  └──────┘  └──────┘        │
│  ┌──────┐  ┌──────┐        │
│  │ Sync │  │Config│        │
│  └──────┘  └──────┘        │
└──────┬──────────┬───────────┘
       │          │
       ▼          ▼
┌────────────┐  ┌────────────┐
│ Twilio     │  │ Twilio     │
│ Sync       │  │ Hosted     │
│ Storage    │  │ Numbers    │
└────────────┘  └────────────┘
```

#### Workflow Diagram
**File:** `workflow.png`  
**Recommended Size:** 1200x600px  
**Description:** Order workflow process  
**Content Suggestions:**
```
Create Order ──► Track Status ──► Capture SID ──► Migrate ──► Configure ──► Complete
     │               │                │              │            │            │
     └───────────────┴────────────────┴──────────────┴────────────┴────────────┘
                              Webhook Callbacks
```

## How to Add Images

### Option 1: Screenshots
1. Deploy your Twilio service
2. Access the dashboard
3. Take screenshots of each view
4. Save to this directory with the filenames above
5. Commit and push

### Option 2: Design Tools
Use tools like:
- **Figma** - UI/UX design
- **Excalidraw** - Diagrams and flowcharts
- **draw.io** - Architecture diagrams
- **Canva** - Banner design

### Option 3: Placeholder Images
For quick setup, you can use placeholder services:
```markdown
![Banner](https://via.placeholder.com/1200x400/E01F26/FFFFFF?text=Twilio+Hosted+Numbers+Workflow)
```

## Image Specifications

### Format
- **Preferred:** PNG (for screenshots and diagrams)
- **Alternative:** JPG (for photos/banners)
- **Vector:** SVG (for logos and icons)

### Size Guidelines
- Keep file sizes under 500KB per image
- Use compression tools like TinyPNG
- Optimize for web (72 DPI)

### Naming Convention
- Use lowercase
- Use hyphens (not underscores)
- Be descriptive: `dashboard-login.png` not `img1.png`

## Updating Documentation

After adding images, verify they display correctly:

```bash
# View README locally
open README.md  # macOS
# or
xdg-open README.md  # Linux
```

## Gitignore Note

This directory is **NOT** in .gitignore. Images should be committed to the repository for documentation purposes.

**Exceptions:** Do NOT commit images that contain:
- Real account credentials
- Personal/sensitive data
- Customer information
- Internal URLs

## Tips for Great Screenshots

1. **Clean browser state**
   - Clear recent history
   - Use incognito mode
   - No personal bookmarks visible

2. **Placeholder data**
   - Use example phone numbers (+15555551234)
   - Use placeholder email addresses
   - Use fake order IDs

3. **Consistent styling**
   - Same zoom level for all screenshots
   - Same browser window size
   - Light/dark mode consistency

4. **High quality**
   - Full HD resolution (1920x1080)
   - Crisp text rendering
   - No compression artifacts

## Current Status

- [ ] banner.png
- [ ] dashboard-login.png
- [ ] dashboard-overview.png
- [ ] dashboard-orders.png
- [ ] dashboard-create-order.png
- [ ] dashboard-config.png
- [ ] architecture.png
- [ ] workflow.png

## Quick Screenshot Commands

### macOS
```bash
# Capture full screen
cmd + shift + 3

# Capture selection
cmd + shift + 4

# Capture window
cmd + shift + 4, then spacebar
```

### Windows
```bash
# Capture full screen
Windows + Print Screen

# Capture selection
Windows + Shift + S
```

### Linux
```bash
# GNOME
gnome-screenshot

# KDE
spectacle
```

---

**Need help?** See [CONTRIBUTING.md](../../CONTRIBUTING.md) for more guidance.
