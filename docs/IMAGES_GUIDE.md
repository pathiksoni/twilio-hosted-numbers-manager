# Images Guide for Documentation

This guide helps you add professional images to the project documentation.

## Quick Start - Placeholder Images

For immediate deployment, you can use placeholder URLs while you create actual images:

### Temporary Placeholders

Edit `README.md` and replace image paths with these URLs:

```markdown
<!-- Banner -->
![Banner](https://via.placeholder.com/1200x400/E01F26/FFFFFF?text=Twilio+Hosted+Numbers+Workflow)

<!-- Dashboard Screenshots -->
![Login](https://via.placeholder.com/800x600/667eea/FFFFFF?text=Dashboard+Login)
![Overview](https://via.placeholder.com/1200x800/667eea/FFFFFF?text=Dashboard+Overview)
![Orders](https://via.placeholder.com/1200x800/667eea/FFFFFF?text=Orders+Management)
![Create](https://via.placeholder.com/1200x800/667eea/FFFFFF?text=Create+Order)
![Config](https://via.placeholder.com/1200x800/667eea/FFFFFF?text=Configuration)

<!-- Architecture -->
![Architecture](https://via.placeholder.com/1000x800/764ba2/FFFFFF?text=Architecture+Diagram)
![Workflow](https://via.placeholder.com/1200x600/764ba2/FFFFFF?text=Workflow+Diagram)
```

## Creating Real Images

### Option 1: Screenshots (Recommended)

**Step 1: Prepare Your Environment**
```bash
# Deploy your service
twilio serverless:deploy

# Note your dashboard URL
open https://your-service.twil.io/index.html
```

**Step 2: Take Screenshots**

For each view, use these test credentials:
- Username: `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` (placeholder)
- Password: `your_test_token` (placeholder)
- Phone: `+15555551234`
- Email: `demo@example.com`

**Screenshot Checklist:**
- [ ] Dashboard login (800x600)
- [ ] Dashboard with metrics showing (1200x800)
- [ ] Orders table with sample data (1200x800)
- [ ] Create order form (1200x800)
- [ ] Configuration panel (1200x800)

**Step 3: Save and Optimize**
```bash
# Save to docs/images/
# File names:
# - dashboard-login.png
# - dashboard-overview.png
# - dashboard-orders.png
# - dashboard-create-order.png
# - dashboard-config.png

# Optimize with ImageOptim (Mac) or TinyPNG
```

### Option 2: Design Tools

#### Figma Template

Create a Figma file with these screens:

**Dashboard Login Screen**
```
┌─────────────────────────────────┐
│                                 │
│    📱 Hosted Numbers Dashboard  │
│                                 │
│  ┌───────────────────────────┐ │
│  │ Account SID               │ │
│  │ ▼ ACxxxxxxxx...           │ │
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │ Auth Token                │ │
│  │ ▼ ••••••••••              │ │
│  └───────────────────────────┘ │
│                                 │
│  ┌───────────────────────────┐ │
│  │        Login              │ │
│  └───────────────────────────┘ │
│                                 │
└─────────────────────────────────┘
```

**Dashboard Overview**
```
┌──────────────────────────────────────────┐
│ 📱 Hosted Numbers Dashboard    [Logout] │
├──────────────────────────────────────────┤
│                                          │
│  ┌─────┐  ┌─────┐  ┌─────┐  ┌─────┐   │
│  │  0  │  │  0  │  │  0  │  │  0  │   │
│  │Total│  │Done │  │Track│  │Migr.│   │
│  └─────┘  └─────┘  └─────┘  └─────┘   │
│                                          │
│  [Orders] [Create] [Config]             │
│  ─────────────────────────────          │
│                                          │
│  📋 Active Orders                       │
│  ┌────────────────────────────────┐    │
│  │ No orders yet. Create one!     │    │
│  └────────────────────────────────┘    │
│                                          │
└──────────────────────────────────────────┘
```

#### Excalidraw Diagrams

**Architecture Diagram:**

1. Go to https://excalidraw.com
2. Create these components:
   - Rectangle: "Your Application"
   - Arrow down
   - Rectangle: "Twilio Serverless Functions"
   - Arrows to: "Twilio Sync" and "Twilio Hosted Numbers API"
3. Export as PNG
4. Save to `docs/images/architecture.png`

**Workflow Diagram:**

1. Create these steps horizontally:
   - Circle: "Create Order"
   - Arrow right
   - Circle: "Track Status"
   - Arrow right
   - Circle: "Capture SID"
   - Arrow right
   - Circle: "Migrate"
   - Arrow right
   - Circle: "Configure"
   - Arrow right
   - Circle: "Complete"
2. Add webhook arrows below
3. Export as PNG
4. Save to `docs/images/workflow.png`

### Option 3: Banner Design

#### Canva Template

1. Go to https://canva.com
2. Create custom size: 1200x400px
3. Design elements:
   - Background: Gradient (Purple to Blue, or Twilio Red)
   - Text: "Twilio Hosted Numbers Workflow"
   - Subtitle: "Automated Phone Number Management"
   - Icons: Phone, Workflow arrows
   - Twilio logo (if permitted)
4. Export as PNG
5. Save to `docs/images/banner.png`

#### Simple Text Banner

For a quick banner, use this Markdown in README:

```markdown
<div align="center">
  <h1>📱 Twilio Hosted Numbers Workflow</h1>
  <p><strong>Automated Phone Number Management System</strong></p>
  <p>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="License">
    </a>
    <img src="https://img.shields.io/badge/Node.js-18+-green.svg" alt="Node">
    <img src="https://img.shields.io/badge/Twilio-Serverless-red.svg" alt="Twilio">
  </p>
</div>
```

## Image Specifications

### Required Dimensions

| Image | Size | Format | Max File Size |
|-------|------|--------|---------------|
| Banner | 1200x400 | PNG/JPG | 300KB |
| Dashboard Login | 800x600 | PNG | 200KB |
| Dashboard Overview | 1200x800 | PNG | 400KB |
| Dashboard Orders | 1200x800 | PNG | 400KB |
| Dashboard Create | 1200x800 | PNG | 400KB |
| Dashboard Config | 1200x800 | PNG | 400KB |
| Architecture | 1000x800 | PNG/SVG | 300KB |
| Workflow | 1200x600 | PNG/SVG | 200KB |

### Quality Guidelines

**DO:**
- ✅ Use high-resolution source (2x actual size)
- ✅ Compress before committing
- ✅ Use placeholder data
- ✅ Show clean, professional UI
- ✅ Maintain consistent styling

**DON'T:**
- ❌ Include real credentials
- ❌ Show personal data
- ❌ Use low-quality screenshots
- ❌ Include browser bookmarks/tabs
- ❌ Commit uncompressed images

## Compression Tools

### Online
- https://tinypng.com - PNG/JPG compression
- https://compressor.io - Multi-format
- https://squoosh.app - Google's image compressor

### Command Line
```bash
# Install ImageMagick
brew install imagemagick  # macOS
sudo apt install imagemagick  # Linux

# Compress PNG
convert input.png -quality 85 output.png

# Resize
convert input.png -resize 1200x800 output.png
```

### macOS App
- ImageOptim (Free) - https://imageoptim.com

## Updating README with Real Images

Once you have real images:

1. **Add images to directory:**
   ```bash
   cp ~/Downloads/*.png docs/images/
   ```

2. **Verify images exist:**
   ```bash
   ls -lh docs/images/
   ```

3. **Commit images:**
   ```bash
   git add docs/images/
   git commit -m "docs: add dashboard screenshots and diagrams"
   git push
   ```

4. **Verify on GitHub:**
   - Images should display automatically in README
   - Check that paths are correct
   - Verify file sizes are reasonable

## Alternative: Hosted Images

If you prefer not to commit images to the repo:

### GitHub Issues (Free Image Hosting)

1. Go to any GitHub issue
2. Drag and drop your image
3. Copy the generated URL
4. Use in README:
   ```markdown
   ![Screenshot](https://user-images.githubusercontent.com/.../.png)
   ```

### CDN Services

- **Cloudinary** - Image CDN
- **Imgur** - Free image hosting
- **imgbb** - Simple hosting

## Testing Image Display

### Local Preview
```bash
# Install markdown preview
npm install -g markdown-preview

# Preview README
markdown-preview README.md
```

### GitHub Preview
Before pushing, use GitHub's preview:
1. Create a draft PR
2. Preview the README
3. Check all images load
4. Merge when satisfied

## Troubleshooting

### Images Not Showing

**Problem:** Broken image links

**Solutions:**
1. Check file path is correct
2. Verify file name matches exactly (case-sensitive)
3. Ensure file is committed to git
4. Check file permissions

### Images Too Large

**Problem:** Slow page load

**Solutions:**
1. Compress with TinyPNG
2. Reduce dimensions
3. Convert to WebP format
4. Use lazy loading

### Wrong Aspect Ratio

**Problem:** Images look stretched

**Solutions:**
1. Crop to correct dimensions
2. Use CSS to constrain: `<img width="1200">`
3. Maintain aspect ratio in design tools

## Examples from Other Projects

Good documentation examples:
- https://github.com/twilio/twilio-video-app-react
- https://github.com/twilio-labs/function-templates
- https://github.com/twilio/flex-plugin-builder

## Need Help?

- See [CONTRIBUTING.md](../CONTRIBUTING.md)
- Check `docs/images/README.md` for checklist
- Open an issue with `[docs]` tag

---

**Ready to add images?** Follow the steps above and commit your changes!
