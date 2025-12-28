/**
         * MOCK DATA STRUCTURE
         * This mirrors a typical Firebase document structure.
         */

console.log("this is working")
const courseJasonData = {
    id: "course_001",
    title: "Full-Stack Web Development Mastery",
    chapters: [
        {
            id: "ch1",
            title: "Module 1: Getting Started",
            topics: [
                {
                    id: "t1_1",
                    title: "Introduction to the Web",
                    videoUrl: "https://www.youtube.com/embed/Zv20G-99y5o",
                    notes: "<h3>Introduction</h3><p>The web is a system of interconnected documents...</p><ul><li>HTTP/HTTPS</li><li>Browsers</li><li>Servers</li></ul>",
                    resources: [{ name: "Handout PDF", type: "pdf" }],
                    quiz: [
                        { q: "What does HTML stand for?", options: ["Hyper Text Markup Language", "Home Tool Markup Language", "Hyperlink Text Mark Language"], correct: 0 }
                    ]
                },
                {
                    id: "t1_2",
                    title: "Environment Setup",
                    videoUrl: "https://www.youtube.com/embed/8-9-7Lz1Z2Y",
                    notes: "<p>In this lesson, we will install VS Code and Node.js.</p>",
                    resources: [{ name: "VS Code Extensions List", type: "link" }],
                    quiz: []
                }
            ]
        },
        {
            id: "ch2",
            title: "Module 2: Advanced CSS & Layouts",
            topics: [
                {
                    id: "t2_1",
                    title: "CSS Grid Deep Dive",
                    videoUrl: "https://www.youtube.com/embed/jV8B24wSN5o",
                    notes: "<h3>Grid Layouts</h3><p>CSS Grid is the most powerful layout system available in CSS.</p>",
                    resources: [{ name: "CSS Grid Cheat Sheet", type: "image" }],
                    quiz: [
                        { q: "Which property creates a grid container?", options: ["display: flex", "display: grid", "display: block"], correct: 1 }
                    ]
                }
            ]
        }
    ]
};


// State variables
let currentTopic = null;
let completedTopics = new Set();

// this is for learning page
function renderLearningCourse(container, courseData) {
    container.innerHTML = `
            <main class="flex-1 flex overflow-hidden">
        
        <!-- Video & Info Section -->
        <section class="flex-1 overflow-y-auto custom-scrollbar p-4 md:p-8">
            <div class="max-w-5xl mx-auto">
                <!-- Video Player -->
                <div class="video-container bg-black" id="video-wrapper">
                    <!-- Loaded via JS -->
                    <div class="absolute inset-0 flex items-center justify-center text-white">
                        <p>Select a lesson to start learning</p>
                    </div>
                </div>

                <!-- Lesson Info -->
                <div class="mt-6">
                    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h2 id="lesson-title" class="text-2xl font-bold text-gray-900">Course Overview</h2>
                            <p id="lesson-breadcrumb" class="text-sm text-gray-500 mt-1">Select a chapter from the sidebar</p>
                        </div>
                        <div class="flex gap-2">
                            <button class="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">
                                <i class="far fa-heart"></i> Save
                            </button>
                            <button class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">
                                <i class="fas fa-check-circle"></i> Complete Lesson
                            </button>
                        </div>
                    </div>

                    <!-- Tabs -->
                    <div class="mt-8 border-b border-gray-200">
                        <nav class="flex gap-8">
                            <button class="tab-btn active border-b-2 border-blue-600 py-4 text-sm font-semibold text-blue-600" id="tab-btn-notes">Notes</button>
                            <button class="tab-btn border-b-2 border-transparent py-4 text-sm font-semibold text-gray-500 hover:text-gray-700" id="tab-btn-quiz">Quiz</button>
                            <button class="tab-btn border-b-2 border-transparent py-4 text-sm font-semibold text-gray-500 hover:text-gray-700" id="tab-btn-resources">Resources</button>
                        </nav>
                    </div>

                    <!-- Tab Content -->
                    <div class="py-6">
                        <div id="tab-notes" class="tab-content active">
                            <div class="prose prose-blue max-w-none text-gray-700" id="notes-content">
                                <p>Select a topic to view its detailed study notes.</p>
                            </div>
                        </div>

                        <div id="tab-quiz" class="tab-content">
                            <div id="quiz-container" class="space-y-6">
                                <!-- Loaded via JS -->
                                <div class="bg-gray-50 border border-gray-200 p-8 rounded-xl text-center">
                                    <i class="fas fa-question-circle text-4xl text-gray-300 mb-4"></i>
                                    <p class="text-gray-600">No quiz available for this topic yet.</p>
                                </div>
                            </div>
                        </div>

                        <div id="tab-resources" class="tab-content">
                            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4" id="resources-list">
                                <!-- Loaded via JS -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Sidebar curriculum -->
        <aside id="sidebar" class="w-80 border-l border-gray-200 bg-white flex flex-col shrink-0 transition-transform duration-300 fixed md:relative inset-y-0 right-0 z-20 translate-x-full md:translate-x-0">
            <div class="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <h3 class="font-bold text-gray-800">Course Content</h3>
                <button class="md:hidden text-gray-500" id="close-sidebar">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="flex-1 overflow-y-auto custom-scrollbar" id="curriculum-accordion">
                <!-- Chapters and Topics loaded via JS -->
            </div>

            <div class="p-4 border-t border-gray-200 bg-gray-50">
                <div class="flex justify-between text-xs font-semibold text-gray-500 mb-2">
                    <span>Course Progress</span>
                    <span id="progress-percent">0%</span>
                </div>
                <div class="w-full bg-gray-200 rounded-full h-2">
                    <div id="progress-bar" class="bg-green-500 h-2 rounded-full transition-all duration-500" style="width: 0%"></div>
                </div>
            </div>
        </aside>
    </main>
            `

    // DOM Elements
    const curriculumEl = document.getElementById('curriculum-accordion');
    const videoWrapper = document.getElementById('video-wrapper');
    const lessonTitle = document.getElementById('lesson-title');
    const breadcrumb = document.getElementById('lesson-breadcrumb');
    const notesContent = document.getElementById('notes-content');
    const resourcesList = document.getElementById('resources-list');
    const quizContainer = document.getElementById('quiz-container');
    const progressBar = document.getElementById('progress-bar');
    const progressPercent = document.getElementById('progress-percent');


    /**
     * Initialize Curriculum UI
     */
    function initCurriculum() {
        curriculumEl.innerHTML = '';

        courseData.chapters.forEach((chapter, cIndex) => {
            const chapterDiv = document.createElement('div');
            chapterDiv.className = "border-b border-gray-100";

            chapterDiv.innerHTML = `
                    <div class="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 font-semibold text-sm text-gray-700 chapter-header">
                        <span>${chapter.title}</span>
                        <i class="fas fa-chevron-down text-xs transition-transform"></i>
                    </div>
                    <div class="chapter-content hidden">
                        ${chapter.topics.map(topic => `
                            <div class="topic-btn topic-${topic.id} topic-item flex items-center gap-3 py-3 px-6 cursor-pointer hover:bg-gray-50 transition-colors border-l-4 border-transparent text-sm" 
                                 onclick="loadTopic('${chapter.id}', '${topic.id}')"
                                 id="topic-${topic.id}">
                                <i class="far ${completedTopics.has(topic.id) ? 'fa-check-circle text-green-500' : 'fa-play-circle text-gray-400'}"></i>
                                <span class="flex-1">${topic.title}</span>
                            </div>
                        `).join('')

                }
                    </div>
                `;


            // courseData.chapters.forEach((chapter) => {
            //     chapter.topics.forEach((topic) => {
            //         //this is to add event listener to topic name
            //         document.getElementById(`topic-${topic.id}`).addEventListener("click", () => {
            //             console.log(`click on ${topic.title}`)
            //         })
            //     })


            // Toggle logic
            const header = chapterDiv.querySelector('.chapter-header');
            const content = chapterDiv.querySelector('.chapter-content');
            const icon = chapterDiv.querySelector('i');
            // const topicBtns = chapterDiv.getElementsByClassName('topic-btn')
            // console.log(topicBtns)
            courseData.chapters.forEach((chapter) => {
                // console.log(chapter);
                chapter.topics.forEach((topic) => {
                    console.log(chapterDiv.querySelector(`.topic-${topic.id}`))
                    // chapterDiv.querySelector(`.topic-${topic.id}`).addEventListener(()=>{
                    //     console.log(`click on ${topic.title}`)})
                    // console.log(topic)
                })
            })

            header.onclick = () => {
                content.classList.toggle('hidden');
                icon.style.transform = content.classList.contains('hidden') ? 'rotate(0deg)' : 'rotate(180deg)';
            };

            curriculumEl.appendChild(chapterDiv);
        })
    }

    /**
     * Load specific Topic Data
     */
    function loadTopic(chapterId, topicId) {
        const chapter = courseData.chapters.find(c => c.id === chapterId);
        const topic = chapter.topics.find(t => t.id === topicId);

        if (!topic) return;
        currentTopic = topic;

        // Update UI
        document.querySelectorAll('.topic-item').forEach(el => el.classList.remove('active'));
        document.getElementById(`topic-${topicId}`).classList.add('active');

        lessonTitle.innerText = topic.title;
        breadcrumb.innerText = `${chapter.title} • ${topic.title}`;

        // Update Video
        videoWrapper.innerHTML = `<iframe src="${topic.videoUrl}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;

        // Update Notes
        notesContent.innerHTML = topic.notes;

        // Update Resources
        resourcesList.innerHTML = topic.resources.length ? topic.resources.map(res => `
                <div class="flex items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                    <i class="fas ${res.type === 'pdf' ? 'fa-file-pdf text-red-500' : 'fa-link text-blue-500'} mr-3"></i>
                    <span class="text-sm font-medium text-gray-700">${res.name}</span>
                    <button class="ml-auto text-gray-400 hover:text-blue-600"><i class="fas fa-download"></i></button>
                </div>
            `).join('') : '<p class="text-gray-500 text-sm italic">No resources provided for this lesson.</p>';

        // Update Quiz
        renderQuiz(topic.quiz);

        // Close mobile sidebar if open
        // toggleSidebar(false);

        // Mark as completed for demo (Simulating an "Update" in Firebase)
        markComplete(topic.id);
    }

    /**
     * Quiz Renderer
     */
    function renderQuiz(quiz) {
        if (!quiz || quiz.length === 0) {
            quizContainer.innerHTML = `
                    <div class="bg-gray-50 border border-gray-200 p-8 rounded-xl text-center">
                        <i class="fas fa-question-circle text-4xl text-gray-300 mb-4"></i>
                        <p class="text-gray-600">No quiz available for this topic yet.</p>
                    </div>`;
            return;
        }

        quizContainer.innerHTML = quiz.map((item, idx) => `
                <div class="bg-white border border-gray-200 p-6 rounded-xl">
                    <h4 class="font-bold text-gray-800 mb-4">Q${idx + 1}: ${item.q}</h4>
                    <div class="space-y-3">
                        ${item.options.map((opt, oIdx) => `
                            <label class="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors group">
                                <input type="radio" name="quiz-${idx}" class="text-blue-600 focus:ring-blue-500 h-4 w-4">
                                <span class="ml-3 text-sm text-gray-700 group-hover:text-blue-800">${opt}</span>
                            </label>
                        `).join('')}
                    </div>
                </div>
            `).join('') + `<button class="w-full bg-gray-900 text-white py-3 rounded-lg font-bold hover:bg-black transition-colors">Submit Quiz Answers</button>`;
    }

    /**
     * Tabs Switcher
     */
    function switchTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active', 'border-blue-600', 'text-blue-600');
            btn.classList.add('border-transparent', 'text-gray-500');
        });
        document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));

        const activeBtn = document.getElementById(`tab-btn-${tab}`);
        activeBtn.classList.add('active', 'border-blue-600', 'text-blue-600');
        activeBtn.classList.remove('border-transparent', 'text-gray-500');

        document.getElementById(`tab-${tab}`).classList.add('active');
    }

    //this is to change to notes tab
    document.getElementById("tab-btn-notes").addEventListener("click", () => {
        console.log("notes")
        switchTab("notes")

    })
    document.getElementById("tab-btn-quiz").addEventListener("click", () => {
        console.log("quiz");
        switchTab('quiz');
    })
    document.getElementById("tab-btn-resources").addEventListener("click", () => {
        console.log("resources")
        switchTab('resources')
    })

    /**
     * Progress Management
     */
    function markComplete(topicId) {
        completedTopics.add(topicId);

        // Update icons in curriculum
        const icon = document.querySelector(`#topic-${topicId} i`);
        if (icon) {
            icon.className = "far fa-check-circle text-green-500";
        }

        // Calculate progress
        let total = 0;
        courseData.chapters.forEach(c => total += c.topics.length);
        const percent = Math.round((completedTopics.size / total) * 100);

        progressBar.style.width = percent + '%';
        progressPercent.innerText = percent + '%';
    }

    /**
     * Mobile Sidebar Controls
     */
    // function toggleSidebar(show) {
    //     const sidebar = document.getElementById('sidebar');
    //     if (show) {
    //         sidebar.classList.remove('translate-x-full');
    //     } else {
    //         sidebar.classList.add('translate-x-full');
    //     }
    // }

    // document.getElementById('mobile-menu-btn').addEventListener('click', () => toggleSidebar(true));
    // document.getElementById('close-sidebar').addEventListener('click', () => toggleSidebar(false));

    //----------------------------------------------------------------------------//

    // Initial Boot
    initCurriculum();
    // Load first topic by default
    loadTopic(courseData.chapters[0].id, courseData.chapters[0].topics[0].id);
}


