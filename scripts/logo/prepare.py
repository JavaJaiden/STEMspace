#!/usr/bin/env python3
"""Download the largest copy of the logo on thestemspace.org (the Space Research
Team flyer) and write the coverage maps the fitters read: blue.npy, pink.npy and
swoosh.npy, in the logo's crop coordinates (flyer offset 234, 25)."""
import os, urllib.request
import numpy as np
from PIL import Image

FLYER = 'https://www.thestemspace.org/uploads/1/1/9/6/119606850/s402267848640700394_p8_i2_w1545.png'
CROP = (234, 25, 704, 259)  # stops above the flyer's pink banner; a little wider than the logo
if not os.path.exists('flyer.png'):
    urllib.request.urlretrieve(FLYER, 'flyer.png')
a = np.asarray(Image.open('flyer.png').convert('RGB').crop(CROP)).astype(np.float32)
R, G, B = a[..., 0], a[..., 1], a[..., 2]
blue = np.clip((255 - R) / (255 - 8), 0, 1) * ((B - R) > 18)
pink = np.clip((255 - G) / (255 - 50), 0, 1) * (((R - G) > 45) & ((R - B) > 15))
np.save('blue.npy', blue); np.save('pink.npy', pink)
sw = np.zeros_like(pink)
for bb in ((253, 38, 470, 116), (6, 160, 255, 234)):          # the two orbit swooshes
    sw[bb[1]:bb[3], bb[0]:bb[2]] = pink[bb[1]:bb[3], bb[0]:bb[2]]
for bb in ((273, 33, 285, 46), (366, 156, 397, 187), (403, 185, 413, 195)):  # dots/star inside those boxes
    sw[bb[1] - 2:bb[3] + 2, bb[0] - 2:bb[2] + 2] = 0
np.save('swoosh.npy', sw)
print('wrote blue.npy, pink.npy, swoosh.npy', blue.shape)
