---
title: "How Computers Boot Up"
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
- BIOS
- Linux
---

Turning on a computer looks simple: press a button, wait a bit, and get a login screen. Underneath, though, the machine has to start running before it has an operating system to help it. That job belongs to the firmware and a chain of small programs that eventually load the kernel.

The details depend on the machine. This post follows a fairly typical x86-64 PC, where UEFI is the normal path today, and compares it with the older BIOS path. The next post follows Linux after the boot loader hands control to the [kernel](/posts/2026-12-23-the-kernel-boot-process/).

## Power On and the Reset Vector

When you press the power button, the power supply and motherboard bring the system’s components up in a controlled order. The processor begins in a special reset state and fetches its first instruction from a fixed address called the **reset vector**. On x86 systems, that address is `0xFFFFFFF0`, near the top of the processor’s physical address space.

That sounds odd if you remember that x86 processors start in real-address mode, which has roots in the original 8086. The reset state uses a hidden segment base so the first instruction can be fetched from the reset vector; the firmware then jumps into its main code. Modern processors have many more modes and features than an 8086, so “it starts like an 8086” is a useful historical shorthand, not a literal description of the whole CPU.

The firmware code lives in nonvolatile flash on the motherboard. At first, the system cannot assume that usable RAM or storage is ready. Firmware initializes enough of the processor, memory controller, and platform hardware to bring up DRAM; on some systems this includes memory training, which can take a moment. It then initializes devices and runs diagnostics. The details and order vary by vendor, so the familiar logo, beeps, and POST screens are not a universal checklist. Some systems can boot without a display or keyboard.

Firmware also discovers the hardware and makes information about the platform available to the operating system. ACPI tables, for example, describe devices and power-management interfaces. The operating system uses this information later; firmware is not simply assigning every resource once and leaving the kernel out of it.

## UEFI: The Usual Boot Path

Most current PCs use **UEFI** firmware. UEFI has a boot manager that reads boot options stored in nonvolatile firmware variables. An option identifies a device and, commonly, a file to run from it.

For a disk, that file is usually on an **EFI System Partition** (ESP), a small partition with a filesystem the firmware can read. The file is a UEFI application: for Linux it might be GRUB, systemd-boot, or the Linux kernel’s own EFI stub; for Windows it is Windows Boot Manager. UEFI loads the selected application and transfers control to it. This is a very different path from “read sector zero and execute it.”

Secure Boot can add a check here. When enabled, firmware verifies that the boot application is trusted according to its configured keys and policy before running it. Secure Boot does not encrypt the disk or prove that every later part of the boot is harmless; it establishes a chain of authorization for boot components.

The boot application then loads what the operating system needs. For Linux, that commonly means the kernel, an optional **initramfs**, and the kernel command line. It also passes information about available memory and the firmware environment. Before handing over full control, a UEFI-aware loader stops using firmware boot services. From here on, the kernel is responsible for managing the machine.

## The Older BIOS and MBR Path

It is still useful to understand the older path because it explains many familiar boot errors and remains available on some systems. In legacy BIOS boot, firmware selects a boot device and reads its first 512-byte sector into memory at `0x7C00`, then jumps to it. On a partitioned disk this sector is usually the **Master Boot Record** (MBR).

An MBR conventionally contains boot code, a four-entry partition table, and a signature. The BIOS does not understand the partition table; the code in the MBR does. Traditional MBR code looks for a partition marked active, loads that partition’s boot sector, and jumps to it. Other boot loaders can use the small MBR area to load more of their own code instead. That is why a message such as “Missing operating system” may come from the disk’s boot code rather than the firmware.

This is the path behind older descriptions of GRUB Stage 1 and Stage 2, and Windows’ old NTLDR loader. Current GRUB, UEFI boot, and modern Windows do not generally follow that exact sequence. A GPT disk may also contain a protective MBR, but that does not make the MBR the UEFI boot loader.

## The Handoff

Whether the loader was started by UEFI or by legacy BIOS, its job is to put the operating system’s starting pieces in memory, provide the parameters they need, and transfer control according to the platform’s boot protocol. The protocol is different for each operating system and architecture; there is no single universal “kernel entry” procedure.

For Linux on x86, the details include a small setup area and a larger kernel image. Older BIOS loaders relied on BIOS disk services and real-mode code. A current UEFI boot can instead launch the kernel through its EFI stub, and modern loaders use the Linux boot protocol to hand off the necessary information. The kernel then takes over processor and memory initialization. That’s where the next post picks up.

## Further Reading

- [UEFI Specification: Boot Manager](https://uefi.org/specs/UEFI/2.11/03_Boot_Manager.html)
- [Microsoft: Boot to UEFI Mode or Legacy BIOS Mode](https://learn.microsoft.com/en-us/windows-hardware/manufacture/desktop/boot-to-uefi-mode-or-legacy-bios-mode)
- [Linux/x86 Boot Protocol](https://docs.kernel.org/arch/x86/boot.html)
- [The Linux EFI Boot Stub](https://docs.kernel.org/admin-guide/efi-stub.html)
