package com.eduji.cbt.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable

private val LightColorScheme = lightColorScheme(
    primary = EdujiSlateDark,
    onPrimary = EdujiSurface,
    primaryContainer = EdujiSlate100,
    onPrimaryContainer = EdujiSlate900,
    secondary = EdujiPrimary,
    onSecondary = EdujiSurface,
    background = EdujiCanvas,
    onBackground = EdujiSlate900,
    surface = EdujiSurface,
    onSurface = EdujiSlate900,
    surfaceVariant = EdujiSlate100,
    onSurfaceVariant = EdujiSlate700,
    outline = EdujiSlate200,
    error = EdujiDanger,
    onError = EdujiSurface,
    errorContainer = EdujiDangerBg,
    onErrorContainer = EdujiDanger
)

@Composable
fun EdujiTheme(
    content: @Composable () -> Unit
) {
    MaterialTheme(
        colorScheme = LightColorScheme,
        typography = Typography,
        content = content
    )
}
