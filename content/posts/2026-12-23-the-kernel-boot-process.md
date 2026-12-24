---
title: "The Kernel Boot Process"
date: '2026-12-23T00:00:00-05:00'
author: Ryan
layout: post
draft: false
categories:
- Systems
- Linux
tags:
- boot
- UEFI
- Linux
- kernel
---

The [previous post](/posts/2026-12-23-how-computers-boot-up/) followed a PC from the power button to the boot loader. Now the loader has found the kernel, put it and any supporting files in memory, and is ready to hand over control. What happens next?

I’ll focus on a modern x86-64 Linux system. There are several boot protocols, and the details vary by architecture, firmware, kernel configuration, and boot loader. This is a guided tour of the main ideas, not a promise that every machine runs the same sequence of functions.

## What the Loader Gives the Kernel

The loader does more than copy a file and jump to its first byte. It has to follow the Linux boot protocol and pass information the kernel cannot yet discover for itself: a command line, an optional initramfs, memory layout, and details about firmware and devices.

With UEFI, the firmware can start a UEFI boot loader such as GRUB or systemd-boot. Linux can also be started directly: its **EFI stub** makes the kernel image usable as a UEFI application, doing some of the work a separate boot loader would otherwise do. The loader or stub uses UEFI services to load the kernel and supporting files, then exits the firmware’s boot services before the kernel takes over.

Legacy BIOS boot is different. It starts with boot sectors and historically uses BIOS disk services while loading the kernel. Linux still documents this path, but it is not the only way to boot Linux, and it is not the normal UEFI path.

On x86, the Linux kernel image is commonly called `bzImage`. Despite the name, that file is not just a compressed copy of the running kernel: it includes setup code and a compressed kernel payload. A UEFI loader can recognize it as a UEFI image; a traditional loader can use the Linux x86 boot protocol. The same kernel has to be prepared for the handoff required by whichever route is being used.

## From Early Startup to `start_kernel()`

The first kernel instructions are architecture-specific assembly. They establish the environment the compiled kernel expects, using the boot parameters passed by the loader. On x86-64, this includes setting up processor state and memory mappings; the compressed kernel startup code also decompresses or relocates the kernel when needed. The exact divisions of work depend on the boot path and kernel build.

The early code eventually reaches [`start_kernel()`](https://github.com/torvalds/linux/blob/master/init/main.c), the start of the main architecture-independent initialization. That function is a long sequence of setup calls, not one magical “start the OS” operation. The kernel initializes core data structures and subsystems, including memory management, scheduling, interrupts, timers, and the device model. It also discovers and configures devices using information provided by firmware and the boot loader.

If you want to follow this in source, start with the [Linux x86 boot protocol documentation](https://docs.kernel.org/arch/x86/boot.html), then browse the [x86 boot code](https://github.com/torvalds/linux/tree/master/arch/x86/boot) and [compressed-kernel startup code](https://github.com/torvalds/linux/tree/master/arch/x86/boot/compressed). The function names are useful landmarks, but line numbers and call paths change between kernel versions.

## Starting Other CPUs

On a multi-core machine, one processor begins the boot work as the **bootstrap processor** (BSP). The other processors are **application processors** (APs); they do not independently run the whole firmware-to-kernel sequence. Once the kernel has established enough of its own environment, it brings the APs online and initializes them through architecture-specific code. This is one reason the boot process has separate early and later stages.

## The First User-Space Process

The kernel’s early work is not finished when `start_kernel()` returns. It starts kernel threads and schedules the remaining initialization. The first user-space process is PID 1, but on a typical modern Linux installation it may not be the final init system right away.

Many systems load an **initramfs** alongside the kernel. The kernel unpacks it into a temporary root filesystem and runs its `/init` program as PID 1. That small early userspace can load storage drivers, unlock an encrypted disk, assemble RAID or LVM, and mount the real root filesystem. It then switches to that filesystem and starts the system’s regular init program—often `systemd`, though other implementations exist.

Without an initramfs, the kernel can try to run an init program directly from the root filesystem. If it cannot find or execute a suitable init, it has nowhere to hand off system management and will eventually panic. Once PID 1 starts, it brings up services, login sessions, and the rest of the user environment.

The boot CPU also has an idle task. When it has no runnable work, it can enter the kernel’s idle loop; when tasks become runnable, the scheduler runs them instead. So the idle loop is not where the whole boot process ends—it is simply what a CPU does when there is nothing else to run. The kernel, its worker threads, and user-space processes are all active by then.

## What About Windows?

The broad shape is similar: firmware starts a boot manager, the boot manager selects an operating-system loader, and that loader prepares the kernel and supporting data. On a current UEFI Windows installation, firmware launches Windows Boot Manager (`bootmgfw.efi`). It uses the Boot Configuration Data (BCD) store to select a Windows boot option and starts the Windows OS loader (`winload.efi`).

The Windows loader prepares the kernel (`ntoskrnl.exe`), the hardware abstraction layer, boot-start drivers, and other data before transferring control to the kernel. Windows then initializes its own kernel subsystems and starts the system processes that bring up services and the sign-in experience. The exact process names and ordering differ from the Windows Server 2003-era NTLDR path described in older boot guides; `NTLDR` and `boot.ini` are historical here, not the current default.

Linux and Windows differ substantially in their kernel and user-space designs, but both need the same kind of handoff: firmware and a loader establish enough of a starting environment for the kernel to take ownership, initialize the machine, and start user space.

## Further Reading

- [Linux/x86 Boot Protocol](https://docs.kernel.org/arch/x86/boot.html)
- [The Linux EFI Boot Stub](https://docs.kernel.org/admin-guide/efi-stub.html)
- [UEFI Specification: Boot Manager](https://uefi.org/specs/UEFI/2.11/03_Boot_Manager.html)
- [Windows boot to UEFI or legacy BIOS mode](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/boot-to-uefi-mode-or-legacy-bios-mode)
- [Windows Internals](https://learn.microsoft.com/en-us/sysinternals/resources/windows-internals)
