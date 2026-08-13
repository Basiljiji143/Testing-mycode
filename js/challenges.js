/**
 * Challenges Module
 * Contains all 8 micro-challenge implementations
 */

const ChallengesModule = (() => {
    /**
     * Challenge: NUMBER RUSH
     * Tap the numbers 1 through 5 in ascending order, scattered randomly
     */
    const numberRush = {
        name: 'NUMBER RUSH',
        difficulty: 'easy',
        duration: 6000,
        render: (container) => {
            container.innerHTML = '';

            const instruction = document.createElement('div');
            instruction.className = 'instruction-text';
            instruction.textContent = 'TAP 1 → 5 IN ORDER!';
            instruction.style.fontSize = '18px';
            instruction.style.marginBottom = '10px';
            instruction.style.color = '#58a6ff';
            instruction.style.fontWeight = 'bold';
            instruction.style.textAlign = 'center';
            container.appendChild(instruction);

            const arena = document.createElement('div');
            arena.style.width = '100%';
            arena.style.height = '280px';
            arena.style.position = 'relative';
            arena.style.border = '2px dashed rgba(88, 166, 255, 0.4)';
            arena.style.borderRadius = '8px';
            arena.style.backgroundColor = 'rgba(88, 166, 255, 0.05)';
            container.appendChild(arena);

            let completed = false;
            let nextExpected = 1;
            const buttons = [];

            // Randomly scattered, non-overlapping-ish positions for 1-5
            const positions = [];
            for (let i = 0; i < 5; i++) {
                positions.push({
                    left: 10 + Math.random() * 75,
                    top: 10 + Math.random() * 75,
                });
            }

            for (let num = 1; num <= 5; num++) {
                const btn = document.createElement('div');
                btn.textContent = num.toString();
                btn.style.position = 'absolute';
                btn.style.left = positions[num - 1].left + '%';
                btn.style.top = positions[num - 1].top + '%';
                btn.style.width = '50px';
                btn.style.height = '50px';
                btn.style.borderRadius = '50%';
                btn.style.backgroundColor = 'rgba(88, 166, 255, 0.15)';
                btn.style.border = '2px solid #58a6ff';
                btn.style.display = 'flex';
                btn.style.alignItems = 'center';
                btn.style.justifyContent = 'center';
                btn.style.fontSize = '22px';
                btn.style.fontWeight = 'bold';
                btn.style.color = '#f0f6fc';
                btn.style.cursor = 'pointer';
                btn.style.userSelect = 'none';
                btn.style.touchAction = 'manipulation';

                const handleTap = () => {
                    if (completed) return;

                    if (num === nextExpected) {
                        btn.style.backgroundColor = 'rgba(63, 185, 80, 0.4)';
                        btn.style.borderColor = '#3fb950';
                        nextExpected++;

                        if (nextExpected > 5) {
                            completed = true;
                            console.log('✅ All numbers tapped in order! SUCCESS');
                            if (window.GameManager) {
                                window.GameManager.onChallengeComplete(true);
                            }
                        }
                    } else {
                        completed = true;
                        console.log('❌ Wrong number tapped! FAILURE');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(false);
                        }
                    }
                };

                btn.addEventListener('click', handleTap);
                arena.appendChild(btn);
                buttons.push({ element: btn, handleTap });
            }

            return {
                elements: buttons.map(b => b.element),
                cleanup: () => {
                    buttons.forEach((b) => {
                        b.element.removeEventListener('click', b.handleTap);
                    });
                },
            };
        },
    };

    /**
     * Challenge 2: TAP THE TARGET
     * Click the moving target before it disappears
     */
    const tapTheTarget = {
        name: 'TAP THE TARGET',
        difficulty: 'medium',
        duration: 4000,
        render: (container) => {
            container.innerHTML = '';
            const target = document.createElement('div');
            target.className = 'target';
            container.appendChild(target);

            let targetX = Math.random() * (container.clientWidth - 60);
            let targetY = Math.random() * (container.clientHeight - 60);
            target.style.left = `${targetX}px`;
            target.style.top = `${targetY}px`;

            let moved = false;
            target.addEventListener('click', () => {
                console.log('✅ Target clicked!');
                if (window.GameManager) {
                    window.GameManager.onChallengeComplete(true);
                }
            });

            let moveInterval = setInterval(() => {
                targetX = Math.random() * (container.clientWidth - 60);
                targetY = Math.random() * (container.clientHeight - 60);
                target.style.left = `${targetX}px`;
                target.style.top = `${targetY}px`;
            }, 800);

            return {
                elements: [target],
                onSuccess: () => true,
                onFailure: () => false,
                cleanup: () => clearInterval(moveInterval),
            };
        },
    };

    /**
     * Challenge 3: REMEMBER
     * Memorize and replay a color sequence
     */
    const remember = {
        name: 'COLOR FLASH',
        difficulty: 'medium',
        duration: 8000,
        render: (container) => {
            container.innerHTML = '';
            
            const colorOptions = [
                { name: 'red', emoji: '🔴', cssColor: '#ff0033' },
                { name: 'blue', emoji: '🔵', cssColor: '#0066ff' },
                { name: 'green', emoji: '🟢', cssColor: '#00ff66' },
                { name: 'yellow', emoji: '🟡', cssColor: '#ffff00' },
            ];
            
            const sequence = [];
            const playerSequence = [];
            let isFlashing = false;
            
            // Generate random sequence of 4 color flashes
            for (let i = 0; i < 4; i++) {
                sequence.push(colorOptions[Math.floor(Math.random() * colorOptions.length)]);
            }

            const sequenceContainer = document.createElement('div');
            sequenceContainer.className = 'memory-sequence';

            // Create 4 colored circles
            const circles = colorOptions.map((colorObj) => {
                const circle = document.createElement('div');
                circle.className = `memory-circle ${colorObj.name}-seq`;
                circle.textContent = colorObj.emoji;
                circle.dataset.color = colorObj.name;
                circle.style.cursor = 'pointer';
                
                circle.addEventListener('click', () => {
                    if (isFlashing) return; // Don't allow clicks during flash sequence
                    
                    playerSequence.push(colorObj.name);
                    
                    // Flash feedback
                    circle.style.transform = 'scale(0.85)';
                    circle.style.boxShadow = `0 0 20px ${colorObj.cssColor}`;
                    setTimeout(() => {
                        circle.style.transform = 'scale(1)';
                        circle.style.boxShadow = 'none';
                    }, 150);
                    
                    console.log(`Player clicked: ${colorObj.name}, sequence so far: ${playerSequence.join(',')}`);
                    
                    // Check if player's sequence matches so far
                    const isCorrectSoFar = playerSequence.every((c, i) => c === sequence[i].name);
                    
                    if (!isCorrectSoFar) {
                        console.log('❌ Wrong color clicked');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(false);
                        }
                        return;
                    }
                    
                    // Check if player completed the full sequence correctly
                    if (playerSequence.length === sequence.length) {
                        console.log('✅ Correct sequence completed!');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(true);
                        }
                    }
                });
                
                sequenceContainer.appendChild(circle);
                return circle;
            });

            container.appendChild(sequenceContainer);
            
            // Add instruction text
            const instruction = document.createElement('div');
            instruction.style.marginTop = '20px';
            instruction.style.fontSize = '14px';
            instruction.style.color = 'var(--text-muted)';
            instruction.textContent = 'Watch the sequence, then click the colors in order...';
            container.appendChild(instruction);

            // Play the sequence after a short delay
            setTimeout(() => {
                playSequence();
            }, 500);

            function playSequence() {
                isFlashing = true;
                let delay = 0;

                sequence.forEach((colorObj, index) => {
                    setTimeout(() => {
                        const circle = circles.find(c => c.dataset.color === colorObj.name);
                        if (circle) {
                            // Flash effect
                            circle.style.opacity = '0.5';
                            circle.style.transform = 'scale(1.1)';
                            circle.style.boxShadow = `0 0 30px ${colorObj.cssColor}`;
                            
                            setTimeout(() => {
                                circle.style.opacity = '1';
                                circle.style.transform = 'scale(1)';
                                circle.style.boxShadow = 'none';
                            }, 400);
                        }
                        
                        // Allow clicks after sequence is done
                        if (index === sequence.length - 1) {
                            setTimeout(() => {
                                isFlashing = false;
                                instruction.textContent = 'Now click the colors in the same order!';
                            }, 500);
                        }
                    }, delay);
                    
                    delay += 600; // Delay between flashes
                });
            }

            return {
                elements: circles,
                isSequenceChallenge: true,
            };
        },
    };

    /**
     * Challenge 4: QUICK MATH
     * Solve a simple math problem
     */
    const quickMath = {
        name: 'QUICK MATH',
        difficulty: 'medium',
        duration: 6000,
        render: (container) => {
            container.innerHTML = '';
            const a = Math.floor(Math.random() * 20) + 1;
            const b = Math.floor(Math.random() * 20) + 1;
            const operators = ['+', '-', '*'];
            const op = operators[Math.floor(Math.random() * operators.length)];

            let correctAnswer;
            if (op === '+') correctAnswer = a + b;
            else if (op === '-') correctAnswer = a - b;
            else correctAnswer = a * b;

            const problemDiv = document.createElement('div');
            problemDiv.className = 'math-problem';
            problemDiv.textContent = `${a} ${op} ${b} = ?`;
            container.appendChild(problemDiv);

            const options = [correctAnswer];
            while (options.length < 4) {
                const wrong = correctAnswer + (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 10) + 1);
                if (!options.includes(wrong)) {
                    options.push(wrong);
                }
            }

            // Shuffle options
            for (let i = options.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [options[i], options[j]] = [options[j], options[i]];
            }

            const optionsDiv = document.createElement('div');
            optionsDiv.className = 'math-options';

            const buttons = options.map((option) => {
                const btn = document.createElement('button');
                btn.className = 'math-btn';
                btn.textContent = option.toString();
                btn.addEventListener('click', () => {
                    if (option === correctAnswer) {
                        btn.style.background = 'var(--success-color)';
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(true);
                        }
                    } else {
                        btn.style.background = 'var(--danger-color)';
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(false);
                        }
                    }
                });
                optionsDiv.appendChild(btn);
                return btn;
            });

            container.appendChild(optionsDiv);

            return {
                elements: buttons,
            };
        },
    };

    /**
     * Challenge 5: SPOT THE CHANGE
     * Identify which icon changed in the grid
     */
    const spotTheChange = {
        name: 'SPOT THE CHANGE',
        difficulty: 'hard',
        duration: 6000,
        render: (container) => {
            container.innerHTML = '';
            const icons = ['🎮', '🎯', '🎲', '⭐', '🎪', '🎨', '🎭', '🎬', '🎤'];
            const changeIndex = Math.floor(Math.random() * 9);
            const selectedIcon = icons[changeIndex];

            const gridDiv = document.createElement('div');
            gridDiv.className = 'game-grid';

            const cells = [];
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                cell.textContent = i === changeIndex ? '💎' : selectedIcon;
                // Don't add 'different' class - keep styling same as others!
                cell.dataset.index = i;
                cell.addEventListener('click', () => {
                    if (i === changeIndex) {
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(true);
                        }
                    } else {
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(false);
                        }
                    }
                });
                gridDiv.appendChild(cell);
                cells.push(cell);
            }

            container.appendChild(gridDiv);

            return {
                elements: cells,
            };
        },
    };

    /**
     * Challenge 6: TYPE BACKWARDS
     * Type a word in reverse
     */
    const typeBackwards = {
        name: 'TYPE BACKWARDS',
        difficulty: 'hard',
        duration: 8000,
        render: (container) => {
            container.innerHTML = '';
            const words = ['SWIFT', 'PIXEL', 'CYBER', 'ARCADE', 'REACT', 'CODE', 'GAME'];
            const word = words[Math.floor(Math.random() * words.length)];
            const reversed = word.split('').reverse().join('');

            const textDiv = document.createElement('div');
            textDiv.className = 'text-input-container';

            const prompt = document.createElement('div');
            prompt.className = 'prompt-text';
            prompt.textContent = word;
            textDiv.appendChild(prompt);

            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = 'Type reversed word';
            input.maxLength = word.length;
            input.addEventListener('input', () => {
                // Case-insensitive comparison
                if (input.value.toUpperCase() === reversed.toUpperCase()) {
                    if (window.GameManager) {
                        window.GameManager.onChallengeComplete(true);
                    }
                }
            });
            textDiv.appendChild(input);

            container.appendChild(textDiv);
            input.focus();

            return {
                elements: [input],
            };
        },
    };

    /**
     * Challenge 7: ODD ONE OUT
     * Find the subtle difference in grid
     */
    const oddOneOut = {
        name: 'ODD ONE OUT',
        difficulty: 'hard',
        duration: 7000,
        render: (container) => {
            container.innerHTML = '';
            
            // Create grid with fruits and one vegetable
            // 4 bananas, 4 apples, 4 grapes, 3 lemons, 1 carrot (odd one out)
            const fruits = ['🍌', '🍌', '🍌', '🍌', '🍎', '🍎', '🍎', '🍎', '🍇'];
            const carrotIndex = Math.floor(Math.random() * 9);
            
            const gridDiv = document.createElement('div');
            gridDiv.className = 'game-grid';

            const cells = [];
            for (let i = 0; i < 9; i++) {
                const cell = document.createElement('div');
                cell.className = 'grid-cell';
                
                // Randomly pick position for carrot (the vegetable - odd one out)
                if (i === carrotIndex) {
                    cell.textContent = '🥕'; // Carrot - the vegetable (odd one out)
                    // Don't add 'different' class - keep styling same as others!
                } else if (fruits.length > 0) {
                    // Fill rest with random fruits
                    const randomIdx = Math.floor(Math.random() * fruits.length);
                    cell.textContent = fruits[randomIdx];
                    fruits.splice(randomIdx, 1);
                }
                
                cell.dataset.index = i;
                cell.addEventListener('click', () => {
                    if (i === carrotIndex) {
                        console.log('✅ Correct! Found the carrot (vegetable)');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(true);
                        }
                    } else {
                        console.log('❌ Wrong! That\'s a fruit, not the vegetable');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(false);
                        }
                    }
                });
                gridDiv.appendChild(cell);
                cells.push(cell);
            }

            container.appendChild(gridDiv);

            return {
                elements: cells,
            };
        },
    };

    /**
     * Challenge 8: STOP THE BAR
     * Stop the bar marker in the target zone
     */
    const stopTheBar = {
        name: 'STOP THE BAR',
        difficulty: 'medium',
        duration: 5000,
        render: (container) => {
            container.innerHTML = '';
            const barContainer = document.createElement('div');
            barContainer.className = 'bar-container';

            const marker = document.createElement('div');
            marker.className = 'bar-marker';

            const targetZone = document.createElement('div');
            targetZone.className = 'target-zone';

            barContainer.appendChild(targetZone);
            barContainer.appendChild(marker);
            container.appendChild(barContainer);

            let stopped = false;
            barContainer.addEventListener('click', () => {
                if (stopped) return;
                stopped = true;

                const markerRect = marker.getBoundingClientRect();
                const containerRect = barContainer.getBoundingClientRect();
                const targetRect = targetZone.getBoundingClientRect();

                const markerLeft = markerRect.left - containerRect.left;
                const success = markerLeft >= targetRect.left - containerRect.left &&
                    markerLeft + markerRect.width <= targetRect.right - containerRect.left;

                if (window.GameManager) {
                    window.GameManager.onChallengeComplete(success);
                }
            });

            return {
                elements: [barContainer],
            };
        },
    };

    /**
     * Challenge 10: SLAP THE FLY
     * Click the fast-moving fly before time runs out
     */
    const slapTheFly = {
        name: 'SLAP THE FLY',
        difficulty: 'hard',
        duration: 4000,
        render: (container) => {
            container.innerHTML = '';

            const instruction = document.createElement('div');
            instruction.className = 'instruction-text';
            instruction.textContent = 'SLAP IT!';
            instruction.style.fontSize = '20px';
            instruction.style.marginBottom = '10px';
            instruction.style.color = '#58a6ff';
            container.appendChild(instruction);

            const flyContainer = document.createElement('div');
            flyContainer.style.width = '100%';
            flyContainer.style.height = '280px';
            flyContainer.style.position = 'relative';
            flyContainer.style.border = '2px dashed #58a6ff';
            flyContainer.style.borderRadius = '8px';
            flyContainer.style.backgroundColor = 'rgba(88, 166, 255, 0.05)';
            flyContainer.style.overflow = 'hidden';
            container.appendChild(flyContainer);

            const fly = document.createElement('div');
            fly.className = 'fly';
            fly.textContent = '🪰';
            fly.style.position = 'absolute';
            fly.style.fontSize = '32px';
            fly.style.cursor = 'pointer';
            fly.style.width = '40px';
            fly.style.height = '40px';
            fly.style.display = 'flex';
            fly.style.alignItems = 'center';
            fly.style.justifyContent = 'center';
            fly.style.userSelect = 'none';
            flyContainer.appendChild(fly);

            let clicked = false;
            const containerRect = flyContainer.getBoundingClientRect();
            const maxX = flyContainer.clientWidth - 40;
            const maxY = flyContainer.clientHeight - 40;

            // Move fly every 150ms
            const moveInterval = setInterval(() => {
                if (!clicked) {
                    let newX = Math.random() * maxX;
                    let newY = Math.random() * maxY;
                    fly.style.left = `${newX}px`;
                    fly.style.top = `${newY}px`;
                }
            }, 150);

            const handleClick = () => {
                if (!clicked) {
                    clicked = true;
                    clearInterval(moveInterval);
                    console.log('✅ Fly caught! SUCCESS');
                    if (window.GameManager) {
                        window.GameManager.onChallengeComplete(true);
                    }
                }
            };

            fly.addEventListener('click', handleClick);
            fly.addEventListener('touchstart', handleClick);

            return {
                elements: [fly],
                cleanup: () => clearInterval(moveInterval),
            };
        },
    };

    /**
     * Challenge 11: DEFUSE THE BOMB
     * Cut the correct wire using Stroop effect confusion
     */
    const defuseTheBomb = {
        name: 'DEFUSE THE BOMB',
        difficulty: 'hard',
        duration: 5000,
        render: (container) => {
            container.innerHTML = '';

            const instruction = document.createElement('div');
            instruction.className = 'instruction-text';
            instruction.style.fontSize = '16px';
            instruction.style.marginBottom = '20px';
            instruction.style.textAlign = 'center';
            container.appendChild(instruction);

            const colorMap = {
                RED: { text: 'RED', display: '🔴', color: '#f85149' },
                BLUE: { text: 'BLUE', display: '🔵', color: '#0066ff' },
                GREEN: { text: 'GREEN', display: '🟢', color: '#00ff66' },
            };

            const colors = Object.keys(colorMap);
            const textColor = colors[Math.floor(Math.random() * colors.length)];
            
            // Pick a different color for the text font
            let displayColor = colors[Math.floor(Math.random() * colors.length)];
            while (displayColor === textColor) {
                displayColor = colors[Math.floor(Math.random() * colors.length)];
            }

            // Update instruction with Stroop effect text
            instruction.textContent = `CUT THE ${textColor} WIRE!`;
            instruction.style.color = colorMap[displayColor].color;
            instruction.style.fontSize = '24px';
            instruction.style.fontWeight = 'bold';

            const wiresContainer = document.createElement('div');
            wiresContainer.style.display = 'flex';
            wiresContainer.style.justifyContent = 'space-around';
            wiresContainer.style.marginTop = '30px';
            wiresContainer.style.gap = '20px';
            container.appendChild(wiresContainer);

            let clicked = false;

            colors.forEach((wireColor) => {
                const wire = document.createElement('div');
                wire.className = 'wire';
                wire.style.width = '60px';
                wire.style.height = '150px';
                wire.style.backgroundColor = colorMap[wireColor].color;
                wire.style.border = '2px solid ' + colorMap[wireColor].color;
                wire.style.borderRadius = '10px';
                wire.style.cursor = 'pointer';
                wire.style.transition = 'all 0.2s';
                wire.style.boxShadow = '0 0 10px ' + colorMap[wireColor].color;
                wire.style.display = 'flex';
                wire.style.alignItems = 'center';
                wire.style.justifyContent = 'center';
                wire.textContent = colorMap[wireColor].display;
                wire.style.fontSize = '40px';

                wire.addEventListener('mouseenter', () => {
                    if (!clicked) {
                        wire.style.transform = 'scale(1.1)';
                        wire.style.boxShadow = '0 0 20px ' + colorMap[wireColor].color;
                    }
                });

                wire.addEventListener('mouseleave', () => {
                    if (!clicked) {
                        wire.style.transform = 'scale(1)';
                        wire.style.boxShadow = '0 0 10px ' + colorMap[wireColor].color;
                    }
                });

                const handleWireClick = () => {
                    if (!clicked) {
                        clicked = true;
                        const isCorrect = wireColor === textColor;
                        console.log(`Player cut ${wireColor} wire (text said ${textColor}): ${isCorrect ? 'SUCCESS' : 'FAILURE'}`);
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(isCorrect);
                        }
                    }
                };

                wire.addEventListener('click', handleWireClick);
                wire.addEventListener('touchstart', handleWireClick);
                wiresContainer.appendChild(wire);
            });

            return {
                elements: Array.from(wiresContainer.children),
            };
        },
    };

    // Array of all challenges
    const allChallenges = [
        numberRush,
        tapTheTarget,
        remember,
        quickMath,
        spotTheChange,
        typeBackwards,
        oddOneOut,
        stopTheBar,
        slapTheFly,
        defuseTheBomb,
    ];

    /**
     * Get a random challenge from the pool (non-repeating)
     */
    let usedChallenges = [];

    const getRandomChallenge = () => {
        if (usedChallenges.length === allChallenges.length) {
            usedChallenges = [];
        }

        let challenge;
        do {
            challenge = allChallenges[Math.floor(Math.random() * allChallenges.length)];
        } while (usedChallenges.includes(challenge));

        usedChallenges.push(challenge);
        return challenge;
    };

    /**
     * Reset the challenge pool
     */
    const resetPool = () => {
        usedChallenges = [];
    };

    // Public API
    return {
        getRandomChallenge,
        resetPool,
        allChallenges,
    };
})();

globalThis.ChallengesModule = ChallengesModule;
