# Technical Reference - Subtitle Quality Analyzer

## Architecture Overview

### System Components

```
┌─────────────────────────────────────────────────────────────┐
│                   DaVinci Resolve API                       │
│                  (resolve, fusion, bmd)                     │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  TimelineAnalyzer Class                     │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Timeline Reading & Data Extraction                  │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Cut Detection Engine                                │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Flash Frame Analysis                                │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│              GermanSpellChecker Class                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  LanguageTool Integration (de-DE)                    │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Error Detection & Suggestion Engine                 │  │
│  └──────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  Report Generator                           │
│             (Text, UI Display, Export)                      │
└─────────────────────────────────────────────────────────────┘
```

---

## Flash Frame Detection Algorithm

### Overview
Flash frames occur when subtitle timing is not properly aligned with video cuts, causing text from one scene to briefly appear in the next scene.

### Detection Process

#### Step 1: Subtitle Extraction
```python
def extract_subtitles():
    """
    Reads all subtitle tracks from the timeline
    Returns: List of subtitle entries with timing data
    """
    for each subtitle track:
        for each clip in track:
            extract:
                - text content
                - start frame (absolute)
                - end frame (absolute)
                - timecode (HH:MM:SS:FF)
```

**Data Structure:**
```python
subtitle = {
    'track': 1,
    'text': 'Hello world',
    'start_frame': 1000,
    'end_frame': 1100,
    'start_timecode': '00:00:41:16',
    'end_timecode': '00:00:45:20',
    'duration_frames': 100
}
```

#### Step 2: Cut Detection
```python
def detect_cuts():
    """
    Analyzes video track to find all edit points
    Returns: List of cut points (frame numbers)
    """
    get all clips from video track 1
    sort clips by timeline position

    for each adjacent clip pair:
        cut_frame = end_frame of clip[i]

        if gap exists between clips:
            mark as "cut_with_gap"
        else:
            mark as "direct_cut"
```

**Cut Point Detection:**
```
Timeline:
[Clip A: 0-1000] → [Clip B: 1000-2000] → [Clip C: 2000-2500]
                 ↑                      ↑
              Cut at 1000           Cut at 2000
```

**Data Structure:**
```python
cut = {
    'frame': 1000,
    'timecode': '00:00:41:16',
    'type': 'direct_cut',
    'gap_frames': 0
}
```

#### Step 3: Overlap Analysis
```python
def detect_flash_frames():
    """
    Checks if any subtitle spans across a cut point
    """
    for each cut_point:
        for each subtitle:
            if subtitle.start < cut_point < subtitle.end:
                # Flash frame detected!
                overlap_frames = subtitle.end - cut_point

                if overlap_frames > tolerance:
                    report_issue(
                        cut_point,
                        subtitle,
                        overlap_frames
                    )
```

**Visual Representation:**
```
Cut occurs at frame 1000
                         ↓ CUT
Timeline: [...........][|][.............]
Subtitle: [Good subtitle]
          ↑            ↑
      Frame 950    Frame 999  ✓ No overlap


                         ↓ CUT
Timeline: [...........][|][.............]
Subtitle: [Flash frame subtitle..........]
          ↑            ↑               ↑
      Frame 950    Frame 1000    Frame 1050  ⚠️ OVERLAP: 50 frames
```

#### Step 4: Tolerance Application
```python
if overlap_frames > tolerance:
    flag_as_issue()
else:
    ignore()  # Within acceptable range
```

**Tolerance Examples:**
- `tolerance = 0`: Any overlap is flagged (strictest)
- `tolerance = 1`: 1 frame overlap is acceptable (standard)
- `tolerance = 5`: Up to 5 frames overlap allowed (lenient)

### Algorithm Complexity
- **Time Complexity**: O(n × m) where n = number of cuts, m = number of subtitles
- **Space Complexity**: O(n + m) for storing subtitle and cut data
- **Typical Performance**: < 1 second for timelines with < 1000 subtitles and < 500 cuts

---

## German Spelling Check Algorithm

### Overview
Uses LanguageTool's German language model (de-DE) to detect spelling, grammar, and typographical errors.

### Detection Process

#### Step 1: Text Preprocessing
```python
def check_text(text):
    """
    Prepares text for spell checking
    """
    # Skip very short text
    if len(text) < 3:
        return []

    # Skip numbers-only
    if text.isdigit():
        return []

    # Process with LanguageTool
    matches = checker.check(text)
```

#### Step 2: Error Detection
```python
for match in matches:
    # Filter for relevant error types
    if match.ruleIssueType in ['misspelling', 'grammar', 'typographical']:
        error = {
            'text': extracted_error_word,
            'suggestions': top_3_replacements,
            'description': human_readable_explanation,
            'offset': character_position,
            'length': error_length
        }
```

**Error Categories Detected:**

1. **Misspellings**
   - Incorrect words: "Helo" → "Hallo"
   - Missing letters: "Deutshland" → "Deutschland"
   - Extra letters: "Helllo" → "Hallo"

2. **Grammar Errors**
   - Gender agreement: "eine Test" → "ein Test"
   - Case errors: "dem Haus" vs "den Haus"
   - Verb conjugation: "ich gehe" vs "ich geht"

3. **Typographical Errors**
   - Missing umlauts: "Muller" → "Müller"
   - Wrong capitalization: "berlin" → "Berlin"
   - Compound word errors: "Haustur" → "Haustür"

#### Step 3: Suggestion Generation
```python
suggestions = match.replacements[:3]  # Top 3 suggestions

# Example output:
{
    'text': 'Helo',
    'suggestions': ['Hallo', 'Hello', 'Held'],
    'description': 'Possible spelling mistake found.'
}
```

#### Step 4: Context Analysis
LanguageTool uses:
- Dictionary lookup
- N-gram analysis
- Grammar rules (German-specific)
- Context-aware suggestions

### LanguageTool Configuration
```python
checker = language_tool_python.LanguageTool('de-DE')
# Language code options:
# - 'de-DE': Standard German (Germany)
# - 'de-AT': Austrian German
# - 'de-CH': Swiss German
```

### Error Filtering Strategy

**Included Errors:**
- `misspelling`: Clearly wrong words
- `grammar`: Structural/grammatical issues
- `typographical`: Typos and capitalization

**Excluded Errors:**
- `style`: Stylistic preferences (too subjective)
- `colloquialism`: Informal language (acceptable in subtitles)
- `redundancy`: Wordiness (context-dependent)

### Performance Characteristics
- **Time per subtitle**: ~50-200ms (depends on text length)
- **Memory usage**: ~200MB (LanguageTool + German model)
- **Network requirement**: First-time download only (~200MB)
- **Offline capability**: Yes (after initial download)

---

## Timecode Conversion

### Frame to Timecode
```python
def frame_to_timecode(frame_number, frame_rate):
    """
    Converts absolute frame number to HH:MM:SS:FF format

    Example:
    frame_number = 2400
    frame_rate = 24.0 fps

    Calculation:
    total_seconds = 2400 / 24.0 = 100.0 seconds
    hours = 100 // 3600 = 0
    minutes = (100 % 3600) // 60 = 1
    seconds = 100 % 60 = 40
    frames = 0

    Result: "00:01:40:00"
    """
    total_seconds = frame_number / frame_rate
    hours = int(total_seconds // 3600)
    minutes = int((total_seconds % 3600) // 60)
    seconds = int(total_seconds % 60)
    frames = int((total_seconds - int(total_seconds)) * frame_rate)

    return f"{hours:02d}:{minutes:02d}:{seconds:02d}:{frames:02d}"
```

### Timecode to Frame
```python
def timecode_to_frames(timecode, frame_rate):
    """
    Converts HH:MM:SS:FF to absolute frame number

    Example:
    timecode = "00:01:40:05"
    frame_rate = 24.0 fps

    Parsing:
    hours = 0
    minutes = 1
    seconds = 40
    frames = 5

    Calculation:
    total_seconds = (0 * 3600) + (1 * 60) + 40 = 100
    total_frames = (100 * 24.0) + 5 = 2405

    Result: 2405
    """
    hours, minutes, seconds, frames = map(int, timecode.split(':'))
    total_seconds = hours * 3600 + minutes * 60 + seconds
    return int(total_seconds * frame_rate + frames)
```

---

## Report Generation

### Text Report Format

```
Structure:
┌─────────────────────────────────────────┐
│ Header (title, timeline info)          │
├─────────────────────────────────────────┤
│ Summary (issue counts by type)         │
├─────────────────────────────────────────┤
│ Flash Frame Issues Section              │
│   - Issue #1 (detailed)                 │
│   - Issue #2 (detailed)                 │
│   - ...                                 │
├─────────────────────────────────────────┤
│ Spelling Error Issues Section           │
│   - Issue #1 (detailed)                 │
│   - Issue #2 (detailed)                 │
│   - ...                                 │
├─────────────────────────────────────────┤
│ Footer                                  │
└─────────────────────────────────────────┘
```

### Issue Data Structure
```python
class SubtitleIssue:
    issue_type: str           # "flash_frame" or "spelling_error"
    timecode: str             # "HH:MM:SS:FF"
    frame_number: int         # Absolute frame
    subtitle_text: str        # Full subtitle text
    description: str          # What's wrong
    recommendation: str       # How to fix
    severity: str             # "high" or "medium"
```

---

## DaVinci Resolve API Integration

### Timeline Access
```python
# Get Resolve instance (global)
resolve = resolve  # Provided by Resolve environment

# Navigate to timeline
projectManager = resolve.GetProjectManager()
project = projectManager.GetCurrentProject()
timeline = project.GetCurrentTimeline()
```

### Subtitle Track Operations
```python
# Get subtitle track count
track_count = timeline.GetTrackCount('subtitle')

# Get clips from subtitle track
clips = timeline.GetItemListInTrack('subtitle', track_index)

# Get subtitle properties
for clip in clips:
    text = clip.GetName()           # Subtitle text
    start = clip.GetStart()         # Timeline position (frames)
    end = clip.GetEnd()             # End position (frames)
```

### Video Track Operations
```python
# Get video clips (for cut detection)
video_clips = timeline.GetItemListInTrack('video', 1)

# Sort by timeline position
sorted_clips = sorted(clips, key=lambda c: c.GetStart())

# Detect cuts between clips
for i in range(len(sorted_clips) - 1):
    current_end = sorted_clips[i].GetEnd()
    next_start = sorted_clips[i + 1].GetStart()
    gap = next_start - current_end
```

### Playhead Control
```python
# Jump to specific timecode
timeline.SetCurrentTimecode("00:01:23:15")

# Get current playhead position
current_tc = timeline.GetCurrentTimecode()
```

---

## UI Event Handling

### Event Flow
```
User clicks "Analyze Timeline"
         ↓
on_analyze() handler triggered
         ↓
Disable UI buttons (prevent double-click)
         ↓
Execute analysis steps:
    1. Extract subtitles
    2. Detect cuts
    3. Analyze flash frames
    4. Check spelling
         ↓
Update UI with results
         ↓
Enable UI buttons
```

### Result Tree Interaction
```python
# Single-click: Show recommendation
def on_result_clicked(ev):
    issue = find_issue_by_frame(ev['item'].UserData)
    display_status(issue.recommendation)

# Double-click: Jump to timecode
def on_result_double_clicked(ev):
    issue = find_issue_by_frame(ev['item'].UserData)
    timeline.SetCurrentTimecode(issue.timecode)
```

---

## Performance Optimization

### Caching Strategy
- Subtitle data cached after extraction
- Cut points cached after detection
- Reanalysis reuses cached data (if available)

### Processing Order
1. **Fast operations first**: Subtitle extraction (~100ms)
2. **Medium operations**: Cut detection (~200ms)
3. **Slow operations last**: Spell checking (~2-5 seconds)

### Memory Management
```python
# Clean up after analysis
self.temp_files = []  # Clear temporary data
self.spell_checker.close()  # Release LanguageTool resources
```

---

## Error Handling

### Graceful Degradation
```python
try:
    import language_tool_python
    self.checker = language_tool_python.LanguageTool('de-DE')
except ImportError:
    print("Spell checker unavailable")
    self.enabled = False
    # Tool continues without spell checking
```

### User Feedback
- All errors shown in UI status bar
- Detailed errors printed to console
- Stack traces available for debugging

---

## Testing Recommendations

### Unit Testing
```python
# Test timecode conversion
assert frame_to_timecode(0, 24.0) == "00:00:00:00"
assert frame_to_timecode(24, 24.0) == "00:00:01:00"
assert frame_to_timecode(2400, 24.0) == "00:01:40:00"

# Test overlap detection
subtitle = {'start_frame': 950, 'end_frame': 1050}
cut_frame = 1000
assert detects_overlap(subtitle, cut_frame) == True
```

### Integration Testing
1. Create test timeline with known issues
2. Run analyzer
3. Verify correct issue count
4. Verify correct timecodes
5. Verify suggestions are valid

### Edge Cases to Test
- Empty timeline
- Timeline with no subtitles
- Timeline with no cuts
- Very long subtitles (>100 words)
- Special characters in German text (ß, ä, ö, ü)
- Multiple subtitle tracks
- Gaps between video clips

---

## Dependencies

### Required Libraries
```python
language-tool-python  # German spell checking
```

### DaVinci Resolve API
- `resolve` (global): Main Resolve instance
- `fusion` (global): Fusion instance
- `bmd` (global): BMD scripting API
- `ui` (from fusion): UI Manager

### Standard Library
```python
import sys
import os
import re
from datetime import datetime
from collections import defaultdict
```

---

## Future Enhancements

### Potential Features
1. **Multi-language support**: Spanish, French, Italian
2. **Scene change detection**: Using frame difference analysis
3. **Subtitle duration validation**: Flag too-fast or too-slow subtitles
4. **Reading speed analysis**: Calculate words-per-minute
5. **Export to CSV/JSON**: Machine-readable report format
6. **Batch processing**: Analyze multiple timelines
7. **Cloud integration**: Push results to project management tools

### API Limitations to Consider
- Only video track 1 analyzed for cuts
- No access to transition effects data
- Text+ clips not in subtitle format
- Limited frame-accurate playback control

---

**Version:** 1.0
**Last Updated:** 2025-01-05
