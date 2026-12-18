---
title: OpenEnv Market Intelligence
summary: A containerised Python simulation that models market dynamics as a Markov decision process, for training and scoring autonomous agents.
category: Simulation
stack: [Python, Docker, Reinforcement learning]
order: 5
code: https://github.com/aman-pokhariya/open-env-meta-me
figure: loop
---

## Overview

OpenEnv Market Intelligence (the `open-env-meta-me` repository) is an environment for autonomous financial agents. It models a market as a Markov decision process: at every step the agent sees the market's state, takes an action, and receives a new state and a reward.

## Highlights

- **A clear environment specification.** Structured state transitions, scoring tasks and the agent interaction loop.
- **Reproducible runs.** The environment is packaged with Docker, so a simulation behaves the same on any machine.
