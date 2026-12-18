---
title: Java UNIX Shell
summary: A POSIX-style command-line shell written from scratch in Java. It parses commands, runs built-ins and launches external programs.
category: Systems
stack: [Java, POSIX]
order: 4
featured: true
code: https://github.com/aman-pokhariya/java_unix_shell
figure: terminal
---

## Overview

A shell is the program behind every terminal: it reads what you type, works out what you meant and runs it. This one is written in Java without leaning on an existing shell, to understand how that loop really works.

## How it works

Every line goes through the same steps:

1. **Read** the line that was typed.
2. **Parse** it into a command and its arguments.
3. **Resolve** the command: either a built-in that the shell handles itself, or a program found by searching the folders listed in `PATH`.
4. **Run** it. External programs start as separate operating-system processes, and the shell waits for them to finish before showing the prompt again.

## Built-ins

Core shell built-ins and their input and output behaviour are implemented from scratch. Some commands have to be built in: `cd`, for example, changes the shell's own working directory, which a separate child process could never do.
