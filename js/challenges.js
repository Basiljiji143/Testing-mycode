/**
 * Challenges Module
 * Contains all 8 micro-challenge implementations
 */

const ChallengesModule = (() => {
    /**
     * Challenge 1: DON'T CLICK RED
     * Click all non-red shapes while avoiding red ones
     */
    const dontClickRed = {
        name: 'DON\'T CLICK RED',
        difficulty: 'easy',
        duration: 5000,
        render: (container) => {
            container.innerHTML = '';
            const colors = ['red', 'green', 'blue', 'yellow'];
            const shapes = [];

            for (let i = 0; i < 6; i++) {
                const color = colors[Math.floor(Math.random() * colors.length)];
                const shape = document.createElement('div');
                shape.className = `shape ${color}`;
                shape.dataset.color = color;
                shape.textContent = '●';
                
                shape.addEventListener('click', () => {
                    if (color !== 'red') {
                        console.log('✅ Correct! Clicked non-red shape');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(true);
                        }
                    } else {
                        console.log('❌ Wrong! Clicked red shape');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(false);
                        }
                    }
                });
                
                container.appendChild(shape);
                shapes.push(shape);
            }

            return {
                elements: shapes,
                onSuccess: (element) => element.dataset.color !== 'red',
                onFailure: (element) => element.dataset.color === 'red',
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
     * Challenge 9: DON'T PANIC!
     * Resist the urge to click for 3 seconds
     */
    const dontPanic = {
        name: 'DON\'T PANIC!',
        difficulty: 'medium',
        duration: 4500,
        render: (container) => {
            container.innerHTML = '';

            const instruction = document.createElement('div');
            instruction.className = 'instruction-text';
            instruction.textContent = 'DO NOT CLICK!';
            instruction.style.fontSize = '24px';
            instruction.style.marginBottom = '20px';
            instruction.style.color = '#f85149';
            instruction.style.fontWeight = 'bold';
            container.appendChild(instruction);

            const button = document.createElement('div');
            button.className = 'panic-button';
            button.style.width = '150px';
            button.style.height = '150px';
            button.style.margin = '20px auto';
            button.style.borderRadius = '50%';
            button.style.backgroundColor = '#f85149';
            button.style.border = '3px solid #ff0000';
            button.style.cursor = 'not-allowed';
            button.style.boxShadow = '0 0 30px rgba(248, 81, 73, 0.8)';
            button.style.display = 'flex';
            button.style.alignItems = 'center';
            button.style.justifyContent = 'center';
            button.style.fontSize = '60px';
            button.style.fontWeight = 'bold';
            button.style.animation = 'pulse 1s ease-in-out infinite';
            button.textContent = '⚠️';
            container.appendChild(button);

            const timer = document.createElement('div');
            timer.className = 'panic-timer';
            timer.style.fontSize = '48px';
            timer.style.fontWeight = 'bold';
            timer.style.marginTop = '30px';
            timer.style.color = '#3fb950';
            timer.style.textAlign = 'center';
            timer.textContent = '3';
            container.appendChild(timer);

            let clicked = false;
            let timeLeft = 3;

            const handleClick = () => {
                if (!clicked) {
                    clicked = true;
                    console.log('❌ Player clicked! FAILURE');
                    if (window.GameManager) {
                        window.GameManager.onChallengeComplete(false);
                    }
                }
            };

            button.addEventListener('click', handleClick);
            button.addEventListener('touchstart', handleClick);

            const timerInterval = setInterval(() => {
                timeLeft--;
                timer.textContent = Math.max(0, timeLeft);
                
                if (timeLeft <= 0) {
                    clearInterval(timerInterval);
                    if (!clicked) {
                        console.log('✅ Player resisted! SUCCESS');
                        if (window.GameManager) {
                            window.GameManager.onChallengeComplete(true);
                        }
                    }
                }
            }, 1000);

            return {
                elements: [button, timer],
                cleanup: () => clearInterval(timerInterval),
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

    /**
     * Challenge 12: CATCH THE GEM
     * Move basket to catch falling gem
     */
    const catchTheGem = {
        name: 'CATCH THE GEM',
        difficulty: 'medium',
        duration: 5000,
        render: (container) => {
            container.innerHTML = '';

            const instruction = document.createElement('div');
            instruction.className = 'instruction-text';
            instruction.textContent = 'CATCH IT! Use Arrow Keys or Mouse';
            instruction.style.fontSize = '14px';
            instruction.style.marginBottom = '10px';
            instruction.style.color = '#d29922';
            instruction.style.textAlign = 'center';
            container.appendChild(instruction);

            const gameArea = document.createElement('div');
            gameArea.style.width = '100%';
            gameArea.style.height = '320px';
            gameArea.style.position = 'relative';
            gameArea.style.border = '2px solid #d29922';
            gameArea.style.borderRadius = '8px';
            gameArea.style.backgroundColor = 'rgba(210, 153, 34, 0.05)';
            gameArea.style.overflow = 'hidden';
            container.appendChild(gameArea);

            // Gem
            const gem = document.createElement('div');
            gem.textContent = '💎';
            gem.style.position = 'absolute';
            gem.style.fontSize = '32px';
            gem.style.width = '40px';
            gem.style.height = '40px';
            gem.style.left = '50%';
            gem.style.top = '10px';
            gem.style.transform = 'translateX(-50%)';
            gameArea.appendChild(gem);

            // Basket
            const basket = document.createElement('div');
            basket.textContent = '🧺';
            basket.style.position = 'absolute';
            basket.style.fontSize = '40px';
            basket.style.width = '50px';
            basket.style.height = '50px';
            basket.style.bottom = '10px';
            basket.style.left = '50%';
            basket.style.transform = 'translateX(-50%)';
            basket.style.userSelect = 'none';
            basket.style.cursor = 'move';
            gameArea.appendChild(basket);

            let gemY = 10;
            let basketX = gameArea.clientWidth / 2 - 25;
            let caught = false;
            let gameAreaRect = gameArea.getBoundingClientRect();

            // Keyboard controls
            const keyPressed = {};
            const handleKeyDown = (e) => {
                if (e.key === 'ArrowLeft') {
                    keyPressed['left'] = true;
                    e.preventDefault();
                }
                if (e.key === 'ArrowRight') {
                    keyPressed['right'] = true;
                    e.preventDefault();
                }
            };

            const handleKeyUp = (e) => {
                if (e.key === 'ArrowLeft') keyPressed['left'] = false;
                if (e.key === 'ArrowRight') keyPressed['right'] = false;
            };

            // Mouse/touch controls
            const handleMouseMove = (e) => {
                const rect = gameArea.getBoundingClientRect();
                basketX = e.clientX - rect.left - 25;
                basketX = Math.max(0, Math.min(basketX, rect.width - 50));
                basket.style.left = (basketX + 25) + 'px';
            };

            const handleTouchMove = (e) => {
                const rect = gameArea.getBoundingClientRect();
                basketX = e.touches[0].clientX - rect.left - 25;
                basketX = Math.max(0, Math.min(basketX, rect.width - 50));
                basket.style.left = (basketX + 25) + 'px';
            };

            document.addEventListener('keydown', handleKeyDown);
            document.addEventListener('keyup', handleKeyUp);
            gameArea.addEventListener('mousemove', handleMouseMove);
            gameArea.addEventListener('touchmove', handleTouchMove);

            // Game loop
            const gameInterval = setInterval(() => {
                if (caught) return;

                // Keyboard movement
                if (keyPressed['left']) {
                    basketX = Math.max(0, basketX - 15);
                }
                if (keyPressed['right']) {
                    basketX = Math.min(gameArea.clientWidth - 50, basketX + 15);
                }
                basket.style.left = (basketX + 25) + 'px';

                // Move gem down
                gemY += 8;
                gem.style.top = gemY + 'px';

                // Check collision
                const gemRect = gem.getBoundingClientRect();
                const basketRect = basket.getBoundingClientRect();
                const gameRect = gameArea.getBoundingClientRect();

                const gemX = basketX + 5;

                if (
                    gemY + 40 >= gameArea.clientHeight - 50 &&
                    gemY <= gameArea.clientHeight - 20 &&
                    gemX + 30 >= basketX &&
                    gemX <= basketX + 50
                ) {
                    caught = true;
                    clearInterval(gameInterval);
                    document.removeEventListener('keydown', handleKeyDown);
                    document.removeEventListener('keyup', handleKeyUp);
                    gameArea.removeEventListener('mousemove', handleMouseMove);
                    gameArea.removeEventListener('touchmove', handleTouchMove);
                    console.log('✅ Gem caught! SUCCESS');
                    if (window.GameManager) {
                        window.GameManager.onChallengeComplete(true);
                    }
                } else if (gemY > gameArea.clientHeight) {
                    caught = true;
                    clearInterval(gameInterval);
                    document.removeEventListener('keydown', handleKeyDown);
                    document.removeEventListener('keyup', handleKeyUp);
                    gameArea.removeEventListener('mousemove', handleMouseMove);
                    gameArea.removeEventListener('touchmove', handleTouchMove);
                    console.log('❌ Gem hit ground! FAILURE');
                    if (window.GameManager) {
                        window.GameManager.onChallengeComplete(false);
                    }
                }
            }, 30);

            return {
                elements: [gem, basket],
                cleanup: () => {
                    clearInterval(gameInterval);
                    document.removeEventListener('keydown', handleKeyDown);
                    document.removeEventListener('keyup', handleKeyUp);
                    gameArea.removeEventListener('mousemove', handleMouseMove);
                    gameArea.removeEventListener('touchmove', handleTouchMove);
                },
            };
        },
    };

    // Array of all challenges
    const allChallenges = [
        dontClickRed,
        tapTheTarget,
        remember,
        quickMath,
        spotTheChange,
        typeBackwards,
        oddOneOut,
        stopTheBar,
        dontPanic,
        slapTheFly,
        defuseTheBomb,
        catchTheGem,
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
