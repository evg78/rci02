.class Lru/rci02/assistant/MainActivity$SelWebView$1;
.super Landroid/view/ActionMode$Callback2;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lru/rci02/assistant/MainActivity$SelWebView;->wrap(Landroid/view/ActionMode$Callback;)Landroid/view/ActionMode$Callback;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lru/rci02/assistant/MainActivity$SelWebView;

.field final synthetic val$c2:Landroid/view/ActionMode$Callback2;


# direct methods
.method constructor <init>(Lru/rci02/assistant/MainActivity$SelWebView;Landroid/view/ActionMode$Callback2;)V
    .registers 3

    .prologue
    .line 95
    iput-object p1, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->this$0:Lru/rci02/assistant/MainActivity$SelWebView;

    iput-object p2, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->val$c2:Landroid/view/ActionMode$Callback2;

    invoke-direct {p0}, Landroid/view/ActionMode$Callback2;-><init>()V

    return-void
.end method


# virtual methods
.method public onActionItemClicked(Landroid/view/ActionMode;Landroid/view/MenuItem;)Z
    .registers 4

    .prologue
    .line 98
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->val$c2:Landroid/view/ActionMode$Callback2;

    invoke-virtual {v0, p1, p2}, Landroid/view/ActionMode$Callback2;->onActionItemClicked(Landroid/view/ActionMode;Landroid/view/MenuItem;)Z

    move-result v0

    return v0
.end method

.method public onCreateActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z
    .registers 5

    .prologue
    .line 96
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->val$c2:Landroid/view/ActionMode$Callback2;

    invoke-virtual {v0, p1, p2}, Landroid/view/ActionMode$Callback2;->onCreateActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z

    move-result v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->this$0:Lru/rci02/assistant/MainActivity$SelWebView;

    iget-boolean v1, v1, Lru/rci02/assistant/MainActivity$SelWebView;->hideSystemMenu:Z

    if-eqz v1, :cond_f

    invoke-interface {p2}, Landroid/view/Menu;->clear()V

    :cond_f
    return v0
.end method

.method public onDestroyActionMode(Landroid/view/ActionMode;)V
    .registers 3

    .prologue
    .line 99
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->val$c2:Landroid/view/ActionMode$Callback2;

    invoke-virtual {v0, p1}, Landroid/view/ActionMode$Callback2;->onDestroyActionMode(Landroid/view/ActionMode;)V

    return-void
.end method

.method public onGetContentRect(Landroid/view/ActionMode;Landroid/view/View;Landroid/graphics/Rect;)V
    .registers 5

    .prologue
    .line 100
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->val$c2:Landroid/view/ActionMode$Callback2;

    invoke-virtual {v0, p1, p2, p3}, Landroid/view/ActionMode$Callback2;->onGetContentRect(Landroid/view/ActionMode;Landroid/view/View;Landroid/graphics/Rect;)V

    return-void
.end method

.method public onPrepareActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z
    .registers 5

    .prologue
    .line 97
    iget-object v0, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->val$c2:Landroid/view/ActionMode$Callback2;

    invoke-virtual {v0, p1, p2}, Landroid/view/ActionMode$Callback2;->onPrepareActionMode(Landroid/view/ActionMode;Landroid/view/Menu;)Z

    move-result v0

    iget-object v1, p0, Lru/rci02/assistant/MainActivity$SelWebView$1;->this$0:Lru/rci02/assistant/MainActivity$SelWebView;

    iget-boolean v1, v1, Lru/rci02/assistant/MainActivity$SelWebView;->hideSystemMenu:Z

    if-eqz v1, :cond_f

    invoke-interface {p2}, Landroid/view/Menu;->clear()V

    :cond_f
    return v0
.end method
