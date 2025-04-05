Let's share together a plan.md file where the clear plan is written with checkboxes.

Each time you work on the project again, or if I just tell you !plan, you have to check on that plan.md again.

At the very top, please do indicate the architectural decisions we are making.

At the top of the file, we will indicate its version.

Each H2 specifies a group of task from the same area.

Each time you want to add a feature, you first have to either add it in the md file and then check it or check it if it is already there.

Feel free to add and remove steps as you which while doing your best to keep it organized

Each time you finish a step and finish running, you can also give me propositions on the MD file (as you feel inspired) : put a check box, the title of the idea and it has to start by a ?, giving me several propositions to chose from

You shall add a small description to quickly explain each step + [files that were impacted] If the file starts with a - verbose mode : on (only applicable by me), you'll do it this way - explain the step + [files that were impacted : lines that were impacted]

Starting the file with a - full focus mode : on If the full focus mode is on (only triggerable by me)

You should watch if each step contains an [ o ], it means I specifically want you to work on it. If there is an [ ? ], it means I want you to explain me the step with more details, if there is a [ T ], it means I want you to test it more carefully.

  

For task management:

- Add estimated time with [~2h], [~1d] format after the task title

- Use status indicators: [IP] for "In Progress", [BL] for "Blocked", [RV] for "Under Review"

- Mark priority with [P1], [P2], [P3] for high/medium/low priority

- Use tags like #frontend, #backend, #ui, #refactor in the task description

  

When finishing a step, at the end of its line, I want a "Testing status [ ]" to be indicated with 🔴 🟡 🟢 appearing from red for starting to green meaning existant.

If you see a Testing Status [1], it means that I want you to at least start building the tests without them being obviously finished. You'll replace the content of the [] by red/yellow/green light.

I also want you to mark dependencies between tasks making full use of indentations.

Here is an example:

- [ ] #1 Setup project repository [~1h] [P1] (→2,3,4) #setup

- [ ] #2 Configure development environment [~3h] [P2] (←1) #devops

- [ ] #3 Create database schema [~2d] [P1] (←1 →5,7) #backend

- [ ] #4 Authentication system [~1d] [P2] (←1 →6,8) #security

  

If I type "!check-consistency", perform a full review of the plan to identify:

- Tasks with missing dependencies

- Circular dependencies

- Blocked critical path items

- Inconsistent estimates compared to dependencies

  

It would look like so:  
## Consistency Check (2024-04-03) 

### Dependency Issues 

- ⚠️ Task #7 depends on #5, but #5 is not dependent on any implementation tasks 

### Critical Path 

- Critical path: #1 → #3 → #5 → #8 → #10 

- ❌ Blocked task on critical path: #5 [BL] "Waiting for API spec" 

### Estimate Consistency 

- ⚠️ Task #4 [~1h] depends on #3 [~2d] which has a much larger estimate 

- ✅ All other task estimates appear consistent with their dependencies 

### Task Status 

- 3 tasks marked [IP] but have [BL] dependencies 

  

Could you also use a tagging system like so?

You add hashtags anywhere in the task description like #frontend #backend, and in the bottom of the file you would complete a section with categorized views like so: 

## Task Views 

### By Tag 

- #backend: #3, #5, #7 

- #security: #4, #10 

### By Priority 

- [P1]: #1, #3, #10 

- [P2]: #2, #4 

### By Status 

- [IP]: #1,

- [BL]: #5, #9 

- [RV]: #4 

- Not started: #2, #7, #8, #10, #11, #12