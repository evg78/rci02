.class Lru/rci02/assistant/MainActivity$SelWebView;
.super Landroid/webkit/WebView;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lru/rci02/assistant/MainActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x8
    name = "SelWebView"
.end annotation


# instance fields
.field volatile hideSystemMenu:Z


# direct methods
.method constructor <init>(Landroid/content/Context;)V
    .registers 3

    .prologue
    .line 89
    invoke-direct {p0, p1}, Landroid/webkit/WebView;-><init>(Landroid/content/Context;)V

    .line 88
    const/4 v0, 0x0

    iput-boolean v0, p0, Lru/rci02/assistant/MainActivity$SelWebView;->hideSystemMenu:Z

    .line 89
    return-void
.end method

.method private wrap(Landroid/view/ActionMode$Callback;)Landroid/view/ActionMode$Callback;
    .registers 4

    .prologue
    .line 92
    if-nez p1, :cond_4

    const/4 v0, 0x0

    .line 103
    :goto_3
    return-object v0

    .line 93
    :cond_4
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x17

    if-lt v0, v1, :cond_16

    instance-of v0, p1, Landroid/view/ActionMode$Callback2;

    if-eqz v0, :cond_16

    .line 94
    check-cast p1, Landroid/view/ActionMode$Callback2;

    .line 95
    new-instance v0, Lru/rci02/assistant/MainActivity$SelWebView$1;

    invoke-direct {v0, p0, p1}, Lru/rci02/assistant/MainActivity$SelWebView$1;-><init>(Lru/rci02/assistant/MainActivity$SelWebView;Landroid/view/ActionMode$Callback2;)V

    goto :goto_3

    .line 103
    :cond_16
    new-instance v0, Lru/rci02/assistant/MainActivity$SelWebView$2;

    invoke-direct {v0, p0, p1}, Lru/rci02/assistant/MainActivity$SelWebView$2;-><init>(Lru/rci02/assistant/MainActivity$SelWebView;Landroid/view/ActionMode$Callback;)V

    goto :goto_3
.end method


# virtual methods
.method public startActionMode(Landroid/view/ActionMode$Callback;)Landroid/view/ActionMode;
    .registers 3

    .prologue
    .line 110
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity$SelWebView;->wrap(Landroid/view/ActionMode$Callback;)Landroid/view/ActionMode$Callback;

    move-result-object v0

    invoke-super {p0, v0}, Landroid/webkit/WebView;->startActionMode(Landroid/view/ActionMode$Callback;)Landroid/view/ActionMode;

    move-result-object v0

    return-object v0
.end method

.method public startActionMode(Landroid/view/ActionMode$Callback;I)Landroid/view/ActionMode;
    .registers 4

    .prologue
    .line 111
    invoke-direct {p0, p1}, Lru/rci02/assistant/MainActivity$SelWebView;->wrap(Landroid/view/ActionMode$Callback;)Landroid/view/ActionMode$Callback;

    move-result-object v0

    invoke-super {p0, v0, p2}, Landroid/webkit/WebView;->startActionMode(Landroid/view/ActionMode$Callback;I)Landroid/view/ActionMode;

    move-result-object v0

    return-object v0
.end method
