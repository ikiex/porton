from django.db import models

# Create your models here.
from django.contrib.auth.models import AbstractUser

class Usuario(AbstractUser):
    must_change_password = models.BooleanField(default=True)
    cuota_pagada = models.BooleanField(default=True)
    casa = models.CharField(max_length=50, null=True, blank=True)

    def __str__(self):
        return self.username