---
title: ShopKart
summary: A full-stack e-commerce store that covers the whole shopping journey, from accounts and search to a Razorpay test checkout and order history.
category: Full-stack
stack: [React, Node.js, Express, MongoDB, Razorpay]
order: 3
featured: true
code: https://github.com/aman-pokhariya/ShopKart
figure: layers
layers: [React storefront, Express API · Node.js, MongoDB]
service: Razorpay
---

## Overview

ShopKart is a multi-module MERN e-commerce application that follows a shopper from signing up all the way to their order history.

## Features

- **Accounts.** Registration and login, with a wishlist and a shopping cart that persists between visits.
- **Finding products.** Search across the catalogue.
- **Checkout.** Payments go through Razorpay's test gateway, so the whole flow works without real money.
- **Orders.** Every completed checkout is saved in MongoDB and appears in the order history.

## How it's built

React on the front, an Express and Node.js API in the middle, MongoDB for products, carts and orders, and Razorpay's test mode for payments.
