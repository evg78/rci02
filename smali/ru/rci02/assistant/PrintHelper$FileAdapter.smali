.class Lru/rci02/assistant/PrintHelper$FileAdapter;
.super Landroid/print/PrintDocumentAdapter;
.source "PrintHelper.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lru/rci02/assistant/PrintHelper;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x8
    name = "FileAdapter"
.end annotation


# instance fields
.field final f:Ljava/io/File;

.field final name:Ljava/lang/String;


# direct methods
.method constructor <init>(Ljava/io/File;Ljava/lang/String;)V
    .registers 3

    .prologue
    .line 26
    invoke-direct {p0}, Landroid/print/PrintDocumentAdapter;-><init>()V

    iput-object p1, p0, Lru/rci02/assistant/PrintHelper$FileAdapter;->f:Ljava/io/File;

    iput-object p2, p0, Lru/rci02/assistant/PrintHelper$FileAdapter;->name:Ljava/lang/String;

    return-void
.end method


# virtual methods
.method public onLayout(Landroid/print/PrintAttributes;Landroid/print/PrintAttributes;Landroid/os/CancellationSignal;Landroid/print/PrintDocumentAdapter$LayoutResultCallback;Landroid/os/Bundle;)V
    .registers 8

    .prologue
    .line 29
    invoke-virtual {p3}, Landroid/os/CancellationSignal;->isCanceled()Z

    move-result v0

    if-eqz v0, :cond_a

    invoke-virtual {p4}, Landroid/print/PrintDocumentAdapter$LayoutResultCallback;->onLayoutCancelled()V

    .line 31
    :goto_9
    return-void

    .line 30
    :cond_a
    new-instance v0, Landroid/print/PrintDocumentInfo$Builder;

    iget-object v1, p0, Lru/rci02/assistant/PrintHelper$FileAdapter;->name:Ljava/lang/String;

    invoke-direct {v0, v1}, Landroid/print/PrintDocumentInfo$Builder;-><init>(Ljava/lang/String;)V

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/print/PrintDocumentInfo$Builder;->setContentType(I)Landroid/print/PrintDocumentInfo$Builder;

    move-result-object v0

    invoke-virtual {v0}, Landroid/print/PrintDocumentInfo$Builder;->build()Landroid/print/PrintDocumentInfo;

    move-result-object v0

    const/4 v1, 0x1

    invoke-virtual {p4, v0, v1}, Landroid/print/PrintDocumentAdapter$LayoutResultCallback;->onLayoutFinished(Landroid/print/PrintDocumentInfo;Z)V

    goto :goto_9
.end method

.method public onWrite([Landroid/print/PageRange;Landroid/os/ParcelFileDescriptor;Landroid/os/CancellationSignal;Landroid/print/PrintDocumentAdapter$WriteResultCallback;)V
    .registers 10

    .prologue
    const/4 v2, 0x0

    .line 34
    .line 36
    :try_start_1
    new-instance v3, Ljava/io/FileInputStream;

    iget-object v0, p0, Lru/rci02/assistant/PrintHelper$FileAdapter;->f:Ljava/io/File;

    invoke-direct {v3, v0}, Ljava/io/FileInputStream;-><init>(Ljava/io/File;)V
    :try_end_8
    .catch Ljava/lang/Exception; {:try_start_1 .. :try_end_8} :catch_84
    .catchall {:try_start_1 .. :try_end_8} :catchall_65

    :try_start_8
    new-instance v1, Ljava/io/FileOutputStream;

    invoke-virtual {p2}, Landroid/os/ParcelFileDescriptor;->getFileDescriptor()Ljava/io/FileDescriptor;

    move-result-object v0

    invoke-direct {v1, v0}, Ljava/io/FileOutputStream;-><init>(Ljava/io/FileDescriptor;)V
    :try_end_11
    .catch Ljava/lang/Exception; {:try_start_8 .. :try_end_11} :catch_88
    .catchall {:try_start_8 .. :try_end_11} :catchall_7f

    .line 37
    const/high16 v0, 0x10000

    :try_start_13
    new-array v0, v0, [B

    .line 38
    :goto_15
    invoke-virtual {v3, v0}, Ljava/io/InputStream;->read([B)I

    move-result v2

    if-lez v2, :cond_4d

    invoke-virtual {p3}, Landroid/os/CancellationSignal;->isCanceled()Z

    move-result v4

    if-eqz v4, :cond_2f

    invoke-virtual {p4}, Landroid/print/PrintDocumentAdapter$WriteResultCallback;->onWriteCancelled()V
    :try_end_24
    .catch Ljava/lang/Exception; {:try_start_13 .. :try_end_24} :catch_34
    .catchall {:try_start_13 .. :try_end_24} :catchall_82

    .line 41
    if-eqz v3, :cond_29

    :try_start_26
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_29
    .catch Ljava/lang/Exception; {:try_start_26 .. :try_end_29} :catch_73

    :cond_29
    :goto_29
    if-eqz v1, :cond_2e

    :try_start_2b
    invoke-virtual {v1}, Ljava/io/OutputStream;->close()V
    :try_end_2e
    .catch Ljava/lang/Exception; {:try_start_2b .. :try_end_2e} :catch_75

    .line 42
    :cond_2e
    :goto_2e
    return-void

    .line 38
    :cond_2f
    const/4 v4, 0x0

    :try_start_30
    invoke-virtual {v1, v0, v4, v2}, Ljava/io/OutputStream;->write([BII)V
    :try_end_33
    .catch Ljava/lang/Exception; {:try_start_30 .. :try_end_33} :catch_34
    .catchall {:try_start_30 .. :try_end_33} :catchall_82

    goto :goto_15

    .line 40
    :catch_34
    move-exception v0

    :goto_35
    :try_start_35
    invoke-virtual {v0}, Ljava/lang/Exception;->getMessage()Ljava/lang/String;

    move-result-object v0

    invoke-static {v0}, Ljava/lang/String;->valueOf(Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    invoke-virtual {p4, v0}, Landroid/print/PrintDocumentAdapter$WriteResultCallback;->onWriteFailed(Ljava/lang/CharSequence;)V
    :try_end_40
    .catchall {:try_start_35 .. :try_end_40} :catchall_82

    .line 41
    if-eqz v3, :cond_45

    :try_start_42
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_45
    .catch Ljava/lang/Exception; {:try_start_42 .. :try_end_45} :catch_79

    :cond_45
    :goto_45
    if-eqz v1, :cond_2e

    :try_start_47
    invoke-virtual {v1}, Ljava/io/OutputStream;->close()V
    :try_end_4a
    .catch Ljava/lang/Exception; {:try_start_47 .. :try_end_4a} :catch_4b

    goto :goto_2e

    :catch_4b
    move-exception v0

    goto :goto_2e

    .line 39
    :cond_4d
    const/4 v0, 0x1

    :try_start_4e
    new-array v0, v0, [Landroid/print/PageRange;

    const/4 v2, 0x0

    sget-object v4, Landroid/print/PageRange;->ALL_PAGES:Landroid/print/PageRange;

    aput-object v4, v0, v2

    invoke-virtual {p4, v0}, Landroid/print/PrintDocumentAdapter$WriteResultCallback;->onWriteFinished([Landroid/print/PageRange;)V
    :try_end_58
    .catch Ljava/lang/Exception; {:try_start_4e .. :try_end_58} :catch_34
    .catchall {:try_start_4e .. :try_end_58} :catchall_82

    .line 41
    if-eqz v3, :cond_5d

    :try_start_5a
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_5d
    .catch Ljava/lang/Exception; {:try_start_5a .. :try_end_5d} :catch_77

    :cond_5d
    :goto_5d
    if-eqz v1, :cond_2e

    :try_start_5f
    invoke-virtual {v1}, Ljava/io/OutputStream;->close()V
    :try_end_62
    .catch Ljava/lang/Exception; {:try_start_5f .. :try_end_62} :catch_63

    goto :goto_2e

    :catch_63
    move-exception v0

    goto :goto_2e

    :catchall_65
    move-exception v0

    move-object v1, v2

    move-object v3, v2

    :goto_68
    if-eqz v3, :cond_6d

    :try_start_6a
    invoke-virtual {v3}, Ljava/io/InputStream;->close()V
    :try_end_6d
    .catch Ljava/lang/Exception; {:try_start_6a .. :try_end_6d} :catch_7b

    :cond_6d
    :goto_6d
    if-eqz v1, :cond_72

    :try_start_6f
    invoke-virtual {v1}, Ljava/io/OutputStream;->close()V
    :try_end_72
    .catch Ljava/lang/Exception; {:try_start_6f .. :try_end_72} :catch_7d

    :cond_72
    :goto_72
    throw v0

    :catch_73
    move-exception v0

    goto :goto_29

    :catch_75
    move-exception v0

    goto :goto_2e

    :catch_77
    move-exception v0

    goto :goto_5d

    :catch_79
    move-exception v0

    goto :goto_45

    :catch_7b
    move-exception v2

    goto :goto_6d

    :catch_7d
    move-exception v1

    goto :goto_72

    :catchall_7f
    move-exception v0

    move-object v1, v2

    goto :goto_68

    :catchall_82
    move-exception v0

    goto :goto_68

    .line 40
    :catch_84
    move-exception v0

    move-object v1, v2

    move-object v3, v2

    goto :goto_35

    :catch_88
    move-exception v0

    move-object v1, v2

    goto :goto_35
.end method
