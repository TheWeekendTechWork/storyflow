<template>
  <div class="reader-container" :class="{ 'minimal-ui': isReading && minimalMode }">

    <!-- Story Selection Header -->
    <div class="reader-header section" v-if="!isReading">
      <div class="container">
        <h1 class="title is-2">📖 Reader</h1>
        <p class="subtitle is-5 has-text-grey">Choose a published story to read</p>
      </div>
    </div>

    <!-- Story Selection -->
    <div class="story-selection section" v-if="!isReading">
      <div class="container">
        <div class="box">
          <div class="field">
            <div class="control has-icons-left">
              <input
                v-model="searchQuery"
                type="text"
                placeholder="Search published stories..."
                class="input"
              />
              <span class="icon is-left">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                </svg>
              </span>
            </div>
          </div>

          <div class="columns is-multiline">
            <div
              v-for="story in filteredStories"
              :key="story.flow_id"
              class="column is-one-third-desktop is-half-tablet"
            >
              <div class="card story-card" @click="selectStory(story)">
                <div class="card-content">
                  <p class="title is-5">{{ story.story_title }}</p>
                  <div class="content">
                    <div class="tags">
                      <span class="tag is-light">
                        <span class="icon is-small">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M8 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm2-3a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm4 8c0 1-1 1-1 1H3s-1 0-1-1 1-4 6-4 6 3 6 4zm-1-.004c-.001-.246-.154-.986-.832-1.664C11.516 10.68 10.289 10 8 10c-2.29 0-3.516.68-4.168 1.332-.678.678-.83 1.418-.832 1.664h10z"/>
                          </svg>
                        </span>
                        {{ story.created_by }}
                      </span>
                      <span class="tag is-light">
                        <span class="icon is-small">
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M21,5C19.89,4.65 18.67,4.5 17.5,4.5C15.55,4.5 13.45,4.9 12,6C10.55,4.9 8.45,4.5 6.5,4.5C4.55,4.5 2.45,4.9 1,6V20.65C1,20.9 1.25,21.15 1.5,21.15C1.6,21.15 1.65,21.1 1.75,21.1C3.1,20.45 5.05,20 6.5,20C8.45,20 10.55,20.4 12,21.5C13.35,20.65 15.8,20 17.5,20C19.15,20 20.85,20.3 22.25,21.05C22.35,21.1 22.4,21.1 22.5,21.1C22.75,21.1 23,20.85 23,20.6V6C22.4,5.55 21.75,5.25 21,5M21,18.5C19.9,18.15 18.7,18 17.5,18C15.8,18 13.35,18.65 12,19.5V8C13.35,7.15 15.8,6.5 17.5,6.5C18.7,6.5 19.9,6.65 21,7V18.5Z"/>
                          </svg>
                        </span>
                        {{ formatWordCount(story.total_words) }}
                      </span>
                      <span v-if="story.contributors && story.contributors.length > 1" class="tag is-light">
                        <span class="icon is-small">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                            <path fill-rule="evenodd" d="M5.216 14A2.238 2.238 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.325 6.325 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1h4.216z"/>
                            <path d="M4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"/>
                          </svg>
                        </span>
                        {{ story.contributors.length }} contributors
                      </span>
                    </div>
                    <!-- Bookmark indicator -->
                    <div v-if="hasBookmark(story.flow_id)" class="notification is-link is-light mt-3 py-2 px-3">
                      <span class="icon-text is-size-7">
                        <span class="icon">
                          <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                            <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5V2zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1H4z"/>
                          </svg>
                        </span>
                        <span>Bookmarked at {{ getBookmarkProgress(story.flow_id) }}%</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="filteredStories.length === 0" class="column is-full">
              <div class="notification is-warning has-text-centered">
                <p class="is-size-5">No published stories found</p>
                <p class="is-size-6 has-text-grey">Stories must be published to appear here</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Reading View -->
    <div class="reading-view section" v-if="isReading && currentStory">
      <!-- Floating Action Bar (Minimal Mode Toggle) -->
      <button 
        class="button is-rounded minimal-mode-toggle" 
        @click="minimalMode = !minimalMode"
        :title="minimalMode ? 'Show controls' : 'Hide controls'"
      >
        <span class="icon">
          <svg v-if="minimalMode" width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M16 8s-3-5.5-8-5.5S0 8 0 8s3 5.5 8 5.5S16 8 16 8zM1.173 8a13.133 13.133 0 0 1 1.66-2.043C4.12 4.668 5.88 3.5 8 3.5c2.12 0 3.879 1.168 5.168 2.457A13.133 13.133 0 0 1 14.828 8c-.058.087-.122.183-.195.288-.335.48-.83 1.12-1.465 1.755C11.879 11.332 10.119 12.5 8 12.5c-2.12 0-3.879-1.168-5.168-2.457A13.134 13.134 0 0 1 1.172 8z"/>
            <path d="M8 5.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM4.5 8a3.5 3.5 0 1 1 7 0 3.5 3.5 0 0 1-7 0z"/>
          </svg>
          <svg v-else width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="m10.79 12.912-1.614-1.615a3.5 3.5 0 0 1-4.474-4.474l-2.06-2.06C.938 6.278 0 8 0 8s3 5.5 8 5.5a7.029 7.029 0 0 0 2.79-.588zM5.21 3.088A7.028 7.028 0 0 1 8 2.5c5 0 8 5.5 8 5.5s-.939 1.721-2.641 3.238l-2.062-2.062a3.5 3.5 0 0 0-4.474-4.474L5.21 3.089z"/>
            <path d="M5.525 7.646a2.5 2.5 0 0 0 2.829 2.829l-2.83-2.829zm4.95.708-2.829-2.83a2.5 2.5 0 0 1 2.829 2.829zm3.171 6-12-12 .708-.708 12 12-.708.708z"/>
          </svg>
        </span>
      </button>

      <!-- Reading Controls (Hidden in minimal mode) -->
      <div class="reading-controls box" v-show="!minimalMode">
        <div class="container">
          <div class="level mb-0">
            <div class="level-left">
              <div class="level-item">
                <button @click="exitReading" class="button is-light">
                  <span class="icon">
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                      <path fill-rule="evenodd" d="M15 8a.5.5 0 0 0-.5-.5H2.707l3.147-3.146a.5.5 0 1 0-.708-.708l-4 4a.5.5 0 0 0 0 .708l4 4a.5.5 0 0 0 .708-.708L2.707 8.5H14.5A.5.5 0 0 0 15 8z"/>
                    </svg>
                  </span>
                  <span>Back to Stories</span>
                </button>
              </div>
              <div class="level-item">
                <p class="subtitle is-6 mb-0 has-text-grey">{{ currentStory.story_title }}</p>
              </div>
            </div>
            
            <div class="level-right">
              <div class="level-item">
                <div class="buttons">
                  <!-- Bookmark Button -->
                  <button 
                    @click="toggleBookmark" 
                    class="button" 
                    :class="currentBookmark ? 'is-link' : 'is-light'"
                    title="Bookmark current position"
                  >
                    <span class="icon">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path v-if="currentBookmark" d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5V2z"/>
                        <path v-else d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v13.5a.5.5 0 0 1-.777.416L8 13.101l-5.223 2.815A.5.5 0 0 1 2 15.5V2zm2-1a1 1 0 0 0-1 1v12.566l4.723-2.482a.5.5 0 0 1 .554 0L13 14.566V2a1 1 0 0 0-1-1H4z"/>
                      </svg>
                    </span>
                    <span>{{ currentBookmark ? 'Bookmarked' : 'Bookmark' }}</span>
                  </button>

                  <!-- Notes Button -->
                  <button 
                    @click="showNotes = !showNotes" 
                    class="button"
                    :class="showNotes ? 'is-info' : 'is-light'"
                    title="View notes and highlights"
                  >
                    <span class="icon">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path d="M5 4a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm-.5 2.5A.5.5 0 0 1 5 6h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zM5 8a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm0 2a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1H5z"/>
                        <path d="M2 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2zm10-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1z"/>
                      </svg>
                    </span>
                    <span>Notes</span>
                    <span v-if="getAnnotationCount() > 0" class="tag is-rounded is-info ml-1">{{ getAnnotationCount() }}</span>
                  </button>

                  <!-- TOC Button -->
                  <button 
                    @click="showTOC = !showTOC" 
                    class="button"
                    :class="showTOC ? 'is-primary' : 'is-light'"
                    title="Table of contents"
                  >
                    <span class="icon">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                        <path fill-rule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z"/>
                      </svg>
                    </span>
                    <span>Contents</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Notes and Highlights Panel -->
        <transition name="slide-down">
          <div class="panel-content" v-if="showNotes">
            <div class="container">
              <div class="box mt-4">
                <h3 class="title is-5">📝 Notes & Highlights</h3>
                
                <!-- Highlight Color Picker -->
                <div class="field is-grouped mb-4">
                  <p class="control">
                    <span class="has-text-grey-light is-size-7">Highlight color:</span>
                  </p>
                  <p class="control">
                    <button 
                      v-for="color in highlightColors" 
                      :key="color.value"
                      @click="selectedHighlightColor = color.value"
                      class="button is-small color-button"
                      :class="{ 'is-active': selectedHighlightColor === color.value }"
                      :style="{ backgroundColor: color.color }"
                      :title="color.label"
                    />
                  </p>
                </div>

                <!-- Annotations List -->
                <div v-if="annotations.length > 0" class="annotations-list">
                  <div 
                    v-for="(annotation, index) in annotations" 
                    :key="index"
                    class="box annotation-item mb-3"
                    @click="scrollToAnnotation(annotation)"
                  >
                    <div class="level is-mobile mb-2">
                      <div class="level-left">
                        <div class="level-item">
                          <span 
                            class="tag is-rounded" 
                            :style="{ backgroundColor: annotation.color }"
                          />
                          <span class="tag is-light ml-2">{{ Math.round(annotation.progress) }}%</span>
                        </div>
                      </div>
                      <div class="level-right">
                        <div class="level-item">
                          <button 
                            @click.stop="removeAnnotation(index)"
                            class="delete is-small"
                          />
                        </div>
                      </div>
                    </div>
                    <p class="is-size-7 mb-2">"{{ annotation.text }}"</p>
                    <p v-if="annotation.note" class="notification is-light is-size-7 py-2 px-3">
                      � {{ annotation.note }}
                    </p>
                  </div>
                </div>
                
                <div v-else class="notification is-light has-text-centered">
                  <p class="has-text-grey">No highlights yet. Select text while reading to highlight.</p>
                </div>
              </div>
            </div>
          </div>
        </transition>

        <!-- Table of Contents Panel -->
        <transition name="slide-down">
          <div class="panel-content" v-if="showTOC">
            <div class="container">
              <div class="box mt-4">
                <h3 class="title is-5">📑 Table of Contents</h3>
                <div v-if="tableOfContents.length > 0" class="toc-list">
                  <a 
                    v-for="(section, index) in tableOfContents" 
                    :key="index"
                    class="panel-block toc-item"
                    @click="scrollToSection(section.index)"
                  >
                    <span class="panel-icon">
                      <span class="tag is-rounded is-link">{{ index + 1 }}</span>
                    </span>
                    <span class="is-size-7">{{ section.preview }}</span>
                  </a>
                </div>
                
                <div v-else class="notification is-light has-text-centered">
                  <p class="has-text-grey">Auto-generated sections</p>
                </div>
              </div>
            </div>
          </div>
        </transition>
      </div>

      <!-- Story Content -->
      <article class="story-content container">
        <header class="has-text-centered mb-6">
          <h1 class="title is-2">{{ currentStory.story_title }}</h1>
          <div class="subtitle is-6 has-text-grey">
            <span>by {{ currentStory.created_by }}</span>
            <span class="mx-2">•</span>
            <span>{{ formatWordCount(currentStory.total_words) }}</span>
            <span class="mx-2" v-if="currentStory.contributors && currentStory.contributors.length > 1">•</span>
            <span v-if="currentStory.contributors && currentStory.contributors.length > 1">
              {{ currentStory.contributors.length }} contributors
            </span>
          </div>
        </header>

        <div 
          class="story-body content is-medium"
          ref="storyBody" 
          @scroll="updateProgress"
          @click="handlePageClick"
          @mouseup="handleTextSelection"
          @touchend="handleTextSelection"
        >
          <p 
            v-for="(paragraph, index) in formattedContent" 
            :key="index" 
            :data-paragraph-index="index"
            class="paragraph"
            :class="getHighlightClass(index)"
          >
            {{ paragraph }}
          </p>
        </div>

        <!-- Text Selection Toolbar -->
        <transition name="fade">
          <div 
            v-if="showSelectionToolbar" 
            class="selection-toolbar buttons are-small"
            :style="toolbarPosition"
          >
            <button 
              v-for="color in highlightColors" 
              :key="color.value"
              @click="highlightSelection(color.value)"
              class="button is-small color-button"
              :style="{ backgroundColor: color.color, border: '2px solid ' + color.color }"
              :title="`Highlight in ${color.label}`"
            />
            <button 
              @click="addNote"
              class="button is-small is-light"
              title="Add note"
            >
              <span class="icon is-small">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M5 4a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm-.5 2.5A.5.5 0 0 1 5 6h6a.5.5 0 0 1 0 1H5a.5.5 0 0 1-.5-.5zM5 8a.5.5 0 0 0 0 1h6a.5.5 0 0 0 0-1H5zm0 2a.5.5 0 0 0 0 1h3a.5.5 0 0 0 0-1H5z"/>
                </svg>
              </span>
            </button>
          </div>
        </transition>
      </article>

      <!-- Progress Bar (Always Visible) -->
      <div class="progress-bar-container">
        <div class="container">
          <div class="level is-mobile mb-2">
            <div class="level-left">
              <div class="level-item">
                <span class="tag is-link is-light">{{ readingProgress }}%</span>
              </div>
            </div>
            <div class="level-right">
              <div class="level-item">
                <span class="is-size-7 has-text-grey">
                  {{ Math.round(currentStory.total_words * readingProgress / 100) }} / {{ currentStory.total_words }} words
                </span>
              </div>
            </div>
          </div>
          <progress 
            class="progress is-link" 
            :value="readingProgress" 
            max="100"
          >
            {{ readingProgress }}%
          </progress>
        </div>
      </div>

      <!-- Page Navigation Zones (Click/Tap Navigation) -->
      <div 
        v-if="readerSettings.navigationMode === 'click'"
        class="page-nav-zones"
      >
        <div class="nav-zone nav-prev" @click="navigatePrevious" title="Previous section" />
        <div class="nav-zone nav-next" @click="navigateNext" title="Next section" />
      </div>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="loading-overlay">
      <div class="loading-spinner"></div>
      <p>Loading story...</p>
    </div>

    <!-- Toast Notification -->
    <transition name="fade">
      <div v-if="toast.show" class="toast-notification" :class="toast.type">
        {{ toast.message }}
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch, onBeforeUnmount } from 'vue';
import { realApi } from '@/api/realServer';
import { useAuthStore } from '@/stores/auth';

interface Story {
  flow_id: string;
  story_title: string;
  total_words: number;
  created_by: string;
  status: string;
  contributors?: Array<{ username: string }>;
  content?: string;
}

interface Bookmark {
  username: string;
  flow_id: string;
  paragraph_index: number;
  scroll_position: number;
  progress: number;
  timestamp: string | number;
}

interface Annotation {
  flow_id: string;
  text: string;
  color: string;
  paragraph_index: number;
  start_offset: number;
  end_offset: number;
  progress: number;
  note?: string;
  timestamp: number;
}

interface ReaderSettings {
  fontFamily: string;
  fontSize: number;
  theme: string;
  lineHeight: number;
  contentWidth: string;
  navigationMode: string;
}

interface TOCSection {
  index: number;
  preview: string;
}

const authStore = useAuthStore();

// Core state
const stories = ref<Story[]>([]);
const currentStory = ref<Story | null>(null);
const isReading = ref(false);
const loading = ref(false);
const searchQuery = ref('');
const readingProgress = ref(0);
const storyBody = ref<HTMLElement | null>(null);
const currentBookmark = ref<Bookmark | null>(null);

// UI State
const minimalMode = ref(false);
const showNotes = ref(false);
const showTOC = ref(false);
const showSelectionToolbar = ref(false);
const toolbarPosition = ref({ top: '0px', left: '0px' });

// Reader Settings (minimal - only navigation mode)
const readerSettings = ref<ReaderSettings>({
  fontFamily: 'Georgia, serif',
  fontSize: 18,
  theme: 'light',
  lineHeight: 1.8,
  contentWidth: 'medium',
  navigationMode: 'scroll'
});

// Annotations (highlights and notes)
const annotations = ref<Annotation[]>([]);
const selectedHighlightColor = ref('yellow');
const currentSelection = ref<{
  text: string;
  paragraphIndex: number;
  startOffset: number;
  endOffset: number;
} | null>(null);

// Table of Contents
const tableOfContents = ref<TOCSection[]>([]);

// Toast notification
const toast = ref({
  show: false,
  message: '',
  type: 'info' as 'info' | 'success' | 'error'
});

const highlightColors = [
  { label: 'Yellow', value: 'yellow', color: '#b58900' },  // Solarized yellow
  { label: 'Green', value: 'green', color: '#859900' },    // Solarized green
  { label: 'Blue', value: 'blue', color: '#268bd2' },      // Solarized blue
  { label: 'Cyan', value: 'cyan', color: '#2aa198' },      // Solarized cyan
  { label: 'Magenta', value: 'magenta', color: '#d33682' } // Solarized magenta
];

// Computed properties
const filteredStories = computed(() => {
  if (!searchQuery.value) return stories.value;
  
  const query = searchQuery.value.toLowerCase();
  return stories.value.filter(
    story =>
      story.story_title.toLowerCase().includes(query) ||
      story.created_by.toLowerCase().includes(query)
  );
});

const formattedContent = computed(() => {
  if (!currentStory.value?.content) return [];
  
  return currentStory.value.content
    .split('\n')
    .filter((para: string) => para.trim().length > 0);
});

// Bookmark storage key
const getBookmarkKey = (flowId: string): string => {
  const username = authStore.user?.username || 'anonymous';
  return `storyflow_bookmark_${username}_${flowId}`;
};

// Load bookmark from localStorage
const loadBookmark = (flowId: string): Bookmark | null => {
  try {
    const key = getBookmarkKey(flowId);
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error loading bookmark:', error);
  }
  return null;
};

// Save bookmark to localStorage
const saveBookmark = (flowId: string, paragraphIndex: number, scrollPosition: number, progress: number) => {
  try {
    const bookmark: Bookmark = {
      username: authStore.user?.username || 'anonymous',
      flow_id: flowId,
      paragraph_index: paragraphIndex,
      scroll_position: scrollPosition,
      progress,
      timestamp: new Date().toISOString()
    };
    
    const key = getBookmarkKey(flowId);
    localStorage.setItem(key, JSON.stringify(bookmark));
    currentBookmark.value = bookmark;
  } catch (error) {
    console.error('Error saving bookmark:', error);
  }
};

// Check if story has bookmark
const hasBookmark = (flowId: string): boolean => {
  return loadBookmark(flowId) !== null;
};

// Get bookmark progress percentage
const getBookmarkProgress = (flowId: string): number => {
  const bookmark = loadBookmark(flowId);
  return bookmark ? Math.round(bookmark.progress) : 0;
};

// Toggle bookmark
const toggleBookmark = () => {
  if (!currentStory.value || !storyBody.value) return;
  
  if (currentBookmark.value) {
    // Remove bookmark
    const key = getBookmarkKey(currentStory.value.flow_id);
    localStorage.removeItem(key);
    currentBookmark.value = null;
  } else {
    // Save bookmark
    const scrollTop = storyBody.value.scrollTop;
    const paragraphIndex = getCurrentParagraphIndex();
    saveBookmark(currentStory.value.flow_id, paragraphIndex, scrollTop, readingProgress.value);
  }
};

// Get current paragraph index based on scroll position
const getCurrentParagraphIndex = (): number => {
  if (!storyBody.value) return 0;
  
  const paragraphs = storyBody.value.querySelectorAll('.paragraph');
  const scrollTop = storyBody.value.scrollTop;
  const containerTop = storyBody.value.getBoundingClientRect().top;
  
  for (let i = 0; i < paragraphs.length; i++) {
    const paragraph = paragraphs[i] as HTMLElement;
    const rect = paragraph.getBoundingClientRect();
    const relativeTop = rect.top - containerTop + scrollTop;
    
    if (relativeTop > scrollTop) {
      return Math.max(0, i - 1);
    }
  }
  
  return paragraphs.length - 1;
};

// Fetch published stories
const fetchStories = async () => {
  try {
    loading.value = true;
    const response = await realApi.stories.getRootStories({ status: 'in_progress' });
    stories.value = response.stories;
  } catch (error) {
    console.error('Error fetching stories:', error);
    showToast('Failed to load stories', 'error');
  } finally {
    loading.value = false;
  }
};

// Format word count with commas
const formatWordCount = (count: number): string => {
  return `${count.toLocaleString()} words`;
};

// Select story to read
const selectStory = async (story: Story) => {
  try {
    loading.value = true;
    // Fetch full story content
    const fullStory = await realApi.stories.getStoryByFlowId(story.flow_id);
    currentStory.value = {
      ...story,
      content: fullStory.content
    };
    isReading.value = true;
    
    await nextTick();
    
    // Load settings and annotations
    loadReaderSettings();
    loadAnnotations(story.flow_id);
    generateTableOfContents();
    
    // Load bookmark if exists
    const bookmark = loadBookmark(story.flow_id);
    currentBookmark.value = bookmark;
    
    // Reset or restore scroll position
    if (storyBody.value) {
      if (bookmark) {
        // Restore bookmark position
        setTimeout(() => {
          if (storyBody.value) {
            storyBody.value.scrollTop = bookmark.scroll_position;
            readingProgress.value = bookmark.progress;
          }
        }, 100);
      } else {
        // Start from beginning
        storyBody.value.scrollTop = 0;
        readingProgress.value = 0;
      }
    }
  } catch (error) {
    console.error('Error loading story:', error);
    showToast('Failed to load story', 'error');
  } finally {
    loading.value = false;
  }
};

// Exit reading mode
const exitReading = () => {
  // Auto-save bookmark before exiting
  if (currentStory.value && storyBody.value) {
    const paragraphIndex = getCurrentParagraphIndex();
    const scrollPos = storyBody.value.scrollTop;
    saveBookmark(currentStory.value.flow_id, paragraphIndex, scrollPos, readingProgress.value);
  }
  
  isReading.value = false;
  currentStory.value = null;
  readingProgress.value = 0;
  currentBookmark.value = null;
  minimalMode.value = false;
  showNotes.value = false;
  showTOC.value = false;
};

// Update reading progress
const updateProgress = () => {
  if (!storyBody.value) return;
  
  const { scrollTop, scrollHeight, clientHeight } = storyBody.value;
  const progress = (scrollTop / (scrollHeight - clientHeight)) * 100;
  readingProgress.value = Math.min(Math.round(progress), 100);
  
  // Auto-save bookmark periodically
  if (currentStory.value && readingProgress.value % 5 === 0) {
    const paragraphIndex = getCurrentParagraphIndex();
    saveBookmark(
      currentStory.value.flow_id,
      paragraphIndex,
      scrollTop,
      readingProgress.value
    );
  }
};

// Annotation Functions
const getAnnotationsKey = (flowId: string): string => {
  const username = authStore.user?.username || 'anonymous';
  return `storyflow_annotations_${username}_${flowId}`;
};

const loadAnnotations = (flowId: string) => {
  try {
    const key = getAnnotationsKey(flowId);
    const data = localStorage.getItem(key);
    annotations.value = data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Failed to load annotations:', error);
    annotations.value = [];
  }
};

const saveAnnotations = () => {
  if (!currentStory.value) return;
  
  try {
    const key = getAnnotationsKey(currentStory.value.flow_id);
    localStorage.setItem(key, JSON.stringify(annotations.value));
  } catch (error) {
    console.error('Failed to save annotations:', error);
  }
};

const handleTextSelection = () => {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) {
    showSelectionToolbar.value = false;
    return;
  }
  
  const selectedText = selection.toString().trim();
  if (!selectedText || selectedText.length < 2) {
    showSelectionToolbar.value = false;
    return;
  }
  
  // Find paragraph index
  const range = selection.getRangeAt(0);
  const container = range.commonAncestorContainer;
  const paragraph = container.nodeType === Node.TEXT_NODE
    ? (container.parentElement as HTMLElement)
    : (container as HTMLElement);
  
  const paragraphIndex = parseInt(paragraph.dataset.paragraphIndex || '0', 10);
  
  // Calculate offsets
  const textContent = paragraph.textContent || '';
  const startOffset = textContent.indexOf(selectedText);
  const endOffset = startOffset + selectedText.length;
  
  currentSelection.value = {
    text: selectedText,
    paragraphIndex,
    startOffset,
    endOffset
  };
  
  // Position toolbar near selection
  const rect = range.getBoundingClientRect();
  toolbarPosition.value = {
    top: `${rect.top - 50}px`,
    left: `${rect.left + rect.width / 2}px`
  };
  
  showSelectionToolbar.value = true;
};

const highlightSelection = (color: string) => {
  if (!currentSelection.value || !currentStory.value) return;
  
  const annotation: Annotation = {
    flow_id: currentStory.value.flow_id,
    text: currentSelection.value.text,
    color,
    paragraph_index: currentSelection.value.paragraphIndex,
    start_offset: currentSelection.value.startOffset,
    end_offset: currentSelection.value.endOffset,
    progress: readingProgress.value,
    timestamp: Date.now()
  };
  
  annotations.value.push(annotation);
  saveAnnotations();
  
  showSelectionToolbar.value = false;
  window.getSelection()?.removeAllRanges();
  
  showToast('Text highlighted', 'success');
};

const addNote = () => {
  if (!currentSelection.value) return;
  
  const note = prompt('Add a note to this highlight:');
  if (!note) {
    showSelectionToolbar.value = false;
    return;
  }
  
  highlightSelection(selectedHighlightColor.value);
  const lastAnnotation = annotations.value[annotations.value.length - 1];
  if (lastAnnotation) {
    lastAnnotation.note = note;
    saveAnnotations();
  }
  
  showToast('Note added', 'success');
};

const removeAnnotation = (index: number) => {
  annotations.value.splice(index, 1);
  saveAnnotations();
  showToast('Annotation removed', 'info');
};

const scrollToAnnotation = (annotation: Annotation) => {
  if (!storyBody.value) return;
  
  const paragraph = storyBody.value.querySelector(
    `[data-paragraph-index="${annotation.paragraph_index}"]`
  ) as HTMLElement;
  
  if (paragraph) {
    paragraph.scrollIntoView({ behavior: 'smooth', block: 'center' });
    
    // Briefly highlight the paragraph
    paragraph.classList.add('flash-highlight');
    setTimeout(() => {
      paragraph.classList.remove('flash-highlight');
    }, 2000);
  }
};

const getHighlightClass = (paragraphIndex: number): string => {
  const hasHighlight = annotations.value.some(
    a => a.paragraph_index === paragraphIndex
  );
  return hasHighlight ? 'has-highlights' : '';
};

const getAnnotationCount = (): number => {
  return annotations.value.length;
};

// Table of Contents
const generateTableOfContents = () => {
  if (!formattedContent.value.length) return;
  
  const sections: TOCSection[] = [];
  const sectionSize = Math.ceil(formattedContent.value.length / 10);
  
  for (let i = 0; i < formattedContent.value.length; i += sectionSize) {
    const preview = formattedContent.value[i].substring(0, 60) + '...';
    sections.push({ index: i, preview });
  }
  
  tableOfContents.value = sections;
};

const scrollToSection = (paragraphIndex: number) => {
  if (!storyBody.value) return;
  
  const paragraph = storyBody.value.querySelector(
    `[data-paragraph-index="${paragraphIndex}"]`
  ) as HTMLElement;
  
  if (paragraph) {
    paragraph.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  
  showTOC.value = false;
};

// Navigation (Click/Tap mode)
const handlePageClick = (event: MouseEvent) => {
  if (readerSettings.value.navigationMode !== 'click') return;
  
  const target = event.target as HTMLElement;
  if (!target.classList.contains('story-body')) return;
  
  const clickX = event.clientX;
  const windowWidth = window.innerWidth;
  
  if (clickX < windowWidth * 0.3) {
    navigatePrevious();
  } else if (clickX > windowWidth * 0.7) {
    navigateNext();
  }
};

const navigatePrevious = () => {
  if (!storyBody.value) return;
  
  const scrollAmount = storyBody.value.clientHeight * 0.9;
  storyBody.value.scrollBy({ top: -scrollAmount, behavior: 'smooth' });
};

const navigateNext = () => {
  if (!storyBody.value) return;
  
  const scrollAmount = storyBody.value.clientHeight * 0.9;
  storyBody.value.scrollBy({ top: scrollAmount, behavior: 'smooth' });
};

// Settings Persistence
const getSettingsKey = (): string => {
  const username = authStore.user?.username || 'anonymous';
  return `storyflow_reader_settings_${username}`;
};

const loadReaderSettings = () => {
  try {
    const key = getSettingsKey();
    const data = localStorage.getItem(key);
    if (data) {
      const saved = JSON.parse(data);
      readerSettings.value = { ...readerSettings.value, ...saved };
    }
  } catch (error) {
    console.error('Failed to load reader settings:', error);
  }
};

const saveReaderSettings = () => {
  try {
    const key = getSettingsKey();
    localStorage.setItem(key, JSON.stringify(readerSettings.value));
  } catch (error) {
    console.error('Failed to save reader settings:', error);
  }
};

// Watch for settings changes
watch(readerSettings, () => {
  saveReaderSettings();
}, { deep: true });

// Keyboard shortcuts
const handleKeyPress = (event: KeyboardEvent) => {
  if (!isReading.value) return;
  
  switch (event.key) {
    case 'ArrowLeft':
      navigatePrevious();
      break;
    case 'ArrowRight':
    case ' ':
      if (event.key === ' ') event.preventDefault();
      navigateNext();
      break;
    case 'b':
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        toggleBookmark();
      }
      break;
    case 'm':
      if (event.ctrlKey || event.metaKey) {
        event.preventDefault();
        minimalMode.value = !minimalMode.value;
      }
      break;
    case 'Escape':
      if (minimalMode.value) {
        minimalMode.value = false;
      } else if (showNotes.value || showTOC.value) {
        showNotes.value = false;
        showTOC.value = false;
      }
      break;
  }
};

// Toast notification
const showToast = (message: string, type: 'info' | 'success' | 'error' = 'info') => {
  toast.value = { show: true, message, type };
  setTimeout(() => {
    toast.value.show = false;
  }, 3000);
};

// Lifecycle
onMounted(() => {
  fetchStories();
  loadReaderSettings();
  window.addEventListener('keydown', handleKeyPress);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeyPress);
});
</script>

<style scoped lang="scss">
@import '@/styles/variables.scss';

.reader-container {
  min-height: 100vh;
  background: var(--color-bg-primary);
  font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
  color: var(--color-text-primary);
}
.minimal-mode-toggle {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 9999;
  opacity: 0.8;
  transition: opacity 0.18s;
  &:hover {
    opacity: 1;
  }
}
.reader-container.minimal-ui .reader-navbar {
  transform: translateY(-100%);
  transition: transform 0.18s ease;
}
.reader-navbar {
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  padding: 16px 0;
  box-shadow: none;
  .navbar-brand {
    font-weight: 600;
    color: var(--color-text-primary);
    text-decoration: none;
    font-size: 20px;
    font-family: 'IBM Plex Mono', 'Fira Code', 'Courier Prime', monospace;
    &:hover {
      color: var(--color-accent);
    }
  }
}
.story-card {
  cursor: pointer;
  transition: all 0.18s ease;
  height: 100%;
  background: var(--color-card);
  border-radius: 12px;
  border: 1.5px solid var(--color-border);
  box-shadow: 0 0 12px rgba(0,0,0,0.5);
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 16px var(--color-accent-alt);
    border-color: var(--color-accent);
  }
  .card-content {
    height: 100%;
    color: var(--color-text-primary);
  }
}
.reading-controls {
  background: var(--color-bg-secondary);
  border-bottom: 1px solid var(--color-border);
  padding: 16px 0;
  box-shadow: none;
}
.panel-content {
  background: var(--color-bg-secondary);
  padding: 0;
}
.color-button {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  padding: 0;
  border: 2px solid transparent;
  transition: all 0.18s;
  &:hover {
    transform: scale(1.1);
  }
  &.is-active {
    border-color: var(--color-text-primary);
    box-shadow: 0 0 0 3px var(--color-accent-alt);
  }
}
.annotation-item {
  cursor: pointer;
  transition: all 0.2s;
  background-color: var(--color-surface);
  
  &:hover {
    box-shadow: 0 4px 8px var(--color-shadow);
    transform: translateY(-2px);
  }
}

// TOC items
.toc-item {
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover {
    background-color: var(--color-background-secondary);
    color: var(--color-primary);
  }
}

// Story content
.story-content {
  padding: 3rem 0;
  max-width: 800px;
}

.story-body {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 1.125rem;
  line-height: 1.8;
  max-height: calc(100vh - 350px);
  overflow-y: auto;
  padding-right: 1rem;
  color: var(--color-text);
  
  .paragraph {
    margin-bottom: 1.5rem;
    text-align: justify;
    text-indent: 2em;
    
    &:first-child {
      text-indent: 0;
    }
    
    &.has-highlights {
      background-color: rgba(181, 137, 0, 0.1); // Solarized yellow tint
      padding: 0.5rem;
      border-radius: var(--border-radius);
      margin-left: -0.5rem;
      margin-right: -0.5rem;
    }
    
    &.flash-highlight {
      animation: flash 2s ease;
    }
  }
}

@keyframes flash {
  0%, 100% { background-color: transparent; }
  50% { background-color: rgba(38, 139, 210, 0.2); } // Solarized blue
}

// Selection toolbar
.selection-toolbar {
  position: fixed;
  transform: translateX(-50%);
  z-index: 10000;
  background: var(--color-surface);
  box-shadow: 0 4px 12px var(--color-shadow);
  border-radius: var(--border-radius);
  padding: 0.5rem;
  border: 1px solid var(--color-border);
}

// Progress bar
.progress-bar-container {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background-color: var(--color-surface);
  border-top: 1px solid var(--color-border);
  padding: 1rem 0;
  z-index: 1000;
  box-shadow: 0 -2px 4px var(--color-shadow);
}

// Page navigation zones
.page-nav-zones {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 50;
  display: flex;
  
  .nav-zone {
    flex: 1;
    pointer-events: auto;
    cursor: pointer;
    opacity: 0;
    transition: opacity 0.2s;
    
    &:hover {
      opacity: 0.05;
      background-color: var(--solarized-base00);
    }
  }
  
  .nav-prev {
    flex: 0 0 30%;
  }
  
  .nav-next {
    flex: 0 0 30%;
    margin-left: auto;
  }
}

// Loading overlay
.loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: var(--color-background);
  opacity: 0.98;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  
  .loading-spinner {
    width: 48px;
    height: 48px;
    border: 4px solid var(--color-border);
    border-top-color: var(--color-primary);
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 1rem;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// Toast notification
.toast-notification {
  position: fixed;
  bottom: 6rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10001;
  min-width: 300px;
  
  &.success {
    background-color: var(--color-success);
    color: var(--solarized-base3);
  }
  
  &.error {
    background-color: var(--color-danger);
    color: var(--solarized-base3);
  }
}

// Transitions
.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--transition-speed);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-down-enter-active,
.slide-down-leave-active {
  transition: all var(--transition-speed) ease;
}

.slide-down-enter-from,
.slide-down-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

// Scrollbar styling
.story-body::-webkit-scrollbar {
  width: 8px;
}

.story-body::-webkit-scrollbar-track {
  background: var(--color-background-secondary);
}

.story-body::-webkit-scrollbar-thumb {
  background: var(--color-border);
  border-radius: var(--border-radius);
  
  &:hover {
    background: var(--solarized-base01);
  }
}

// Responsive
@media screen and (max-width: 768px) {
  .story-content {
    padding: 1.5rem 0;
  }
  
  .story-body {
    font-size: 1rem;
    max-height: calc(100vh - 300px);
  }
  
  .minimal-mode-toggle {
    top: 0.5rem;
    right: 0.5rem;
  }
}

.tag.is-light {
  background: var(--color-bg-secondary) !important;
  color: var(--color-text-primary) !important;
  border: 1px solid var(--color-border);
  opacity: 1 !important;
}
</style>
