# OPTIX-2012: Cycles on OptiX in Blender (20.12)

The owner's order, 20.12: turn on OptiX in Blender on the RTX 4060 desktop.

## 1. Machine setting (done once, not in the repo)
Blender 5.3 on the desktop, Preferences > System > Cycles Render Devices, set by script and saved with
`bpy.ops.wm.save_userpref()`:

| Device Blender lists | Use |
|---|---|
| OPTIX: NVIDIA GeForce RTX 4060 | **on** |
| CUDA: NVIDIA GeForce RTX 4060 | off |
| CPU: 12th Gen Intel Core i5-12400F | off |

NVIDIA driver 621.47. OptiX was offered, so CUDA is not needed. A fresh Blender run reads back `OPTIX`, with the RTX 4060 on.

## 2. The bridge
`tools/blender-bridge/blender/run_job.py` has no Cycles job. Its previews are Workbench and EEVEE, which already draw on
the card. **The bridge is unchanged.**

## 3. Scripts that bake with Cycles
- **`ao155_poly.py`, `kit153_poly.py`, `kit157_poly.py`:** these already took OptiX, else CUDA. When neither was there they
  stopped with an error. Now they bake the same AO on the CPU, only slower, so a machine without a card keeps working.
- **`charlook.py`:** this one baked on the CPU. Now it takes OptiX, else CUDA, else the CPU, in the same way.
- **Forcing the CPU:** in all four scripts, `LBA3_CYCLES_DEVICE=CPU` forces it, which is useful for timing.
- **Unchanged:** samples, distances and denoising. The AO bakes keep denoising off, so no asset looks different.

## 4. Timings on this desktop
| Job | CPU | OptiX |
|---|---|---|
| `charlook.py` on 4 looks (arch1, arch2, arch3, archKid1), 64 samples, whole Blender run (about 1.5 s of it is start-up) | 8.5 s | 6.9 s |
| One Cycles render, 1280×720, 256 samples, denoised (OIDN on the CPU, OptiX on the GPU), default scene | 13.4 s | 1.3 s |

**Same AO from both devices:** charlook's 4 looks gave the same number of shaded vertices on the CPU and on OptiX. The
mean AO matched, with arch2 differing by 0.001 out of 255.

Branch `local/optix-2012`.
